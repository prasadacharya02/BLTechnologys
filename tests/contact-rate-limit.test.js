/** @jest-environment node */

import {
  CONTACT_RATE_LIMIT_MAX,
  CONTACT_RATE_LIMIT_WINDOW_MS,
  checkContactRateLimit,
  getClientAddress,
} from '../lib/contact-rate-limit';

const originalSecret = process.env.CONTACT_RATE_LIMIT_SECRET;

function makeFakeDb(databaseName = `test-${Math.random()}`) {
  const documents = new Map();
  const collection = {
    createIndex: jest.fn().mockResolvedValue('contact_rate_limits_expires_at_ttl'),
    findOneAndUpdate: jest.fn(async (filter, update) => {
      const current = documents.get(filter._id) || {
        _id: filter._id,
        ...update.$setOnInsert,
        count: 0,
      };
      current.count += update.$inc.count;
      documents.set(filter._id, current);
      return { ...current };
    }),
  };
  const db = {
    databaseName,
    collection: jest.fn().mockReturnValue(collection),
  };
  return { db, collection, documents };
}

describe('Atlas-backed contact rate limiter', () => {
  beforeEach(() => {
    process.env.CONTACT_RATE_LIMIT_SECRET = 'test-secret-for-rate-limit-32-chars';
  });

  afterAll(() => {
    if (originalSecret === undefined) delete process.env.CONTACT_RATE_LIMIT_SECRET;
    else process.env.CONTACT_RATE_LIMIT_SECRET = originalSecret;
  });

  test('limits a hashed client address to five requests per 15-minute window', async () => {
    const { db, collection, documents } = makeFakeDb();
    const now = new Date('2026-11-06T12:00:00.000Z');
    const results = [];
    for (let attempt = 0; attempt < CONTACT_RATE_LIMIT_MAX + 1; attempt += 1) {
      results.push(await checkContactRateLimit(db, '203.0.113.17', now));
    }

    expect(results.slice(0, CONTACT_RATE_LIMIT_MAX).every((result) => result.allowed)).toBe(true);
    expect(results[CONTACT_RATE_LIMIT_MAX].allowed).toBe(false);
    expect(results[CONTACT_RATE_LIMIT_MAX].retryAfterSeconds).toBeGreaterThan(0);
    expect(collection.createIndex).toHaveBeenCalledWith(
      { expiresAt: 1 },
      { expireAfterSeconds: 0, name: 'contact_rate_limits_expires_at_ttl' }
    );
    const storedId = [...documents.keys()][0];
    expect(storedId).toMatch(/^[a-f0-9]{64}:/);
    expect(storedId).not.toContain('203.0.113.17');
    expect(CONTACT_RATE_LIMIT_WINDOW_MS).toBe(15 * 60 * 1000);
  });

  test('derives the address from proxy headers and uses a safe fallback', () => {
    const request = new Request('https://example.test/api/contact', {
      headers: { 'x-forwarded-for': '203.0.113.8, 10.0.0.2' },
    });
    expect(getClientAddress(request)).toBe('203.0.113.8');
    expect(getClientAddress(new Request('https://example.test/api/contact'))).toBe('unknown');
    expect(getClientAddress(new Request('https://example.test/api/contact', {
      headers: { 'x-forwarded-for': 'attacker-controlled-value' },
    }))).toBe('unknown');
  });

  test('requires a sufficiently long HMAC secret', async () => {
    const { db } = makeFakeDb();
    process.env.CONTACT_RATE_LIMIT_SECRET = 'short';
    await expect(checkContactRateLimit(db, '203.0.113.17')).rejects.toThrow(
      /at least 32 characters/
    );
  });
});

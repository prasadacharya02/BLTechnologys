/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));

import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb';
import { getDb } from '../lib/mongodb';
import {
  ADMIN_LOGIN_RATE_LIMIT_MAX,
  ADMIN_SESSION_TTL_MS,
  buildAdminSessionCookie,
  checkAdminLoginRateLimit,
  createAdminSession,
  createUserSession,
  getAdminConfig,
  getAdminCookieName,
  getAdminSessionFromToken,
  getAuthSessionFromToken,
  getAdminTokenFromRequest,
  verifyAdminCredentials,
} from '../lib/admin-auth';

const ENV_KEYS = ['ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'AUTH_SECRET'];
const originalValues = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
const originalNodeEnv = process.env.NODE_ENV;
const TEST_PASSWORD = 'Synthetic-Admin-Pass-2026';

function makeDatabase() {
  const sessions = {
    createIndex: jest.fn().mockResolvedValue('index'),
    insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
    findOne: jest.fn(),
    deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 }),
  };
  const limits = {
    createIndex: jest.fn().mockResolvedValue('ttl'),
    findOneAndUpdate: jest.fn(),
  };
  const users = {
    createIndex: jest.fn().mockResolvedValue('index'),
    findOne: jest.fn(),
  };
  const db = {
    collection: jest.fn((name) => name === 'admin_sessions' ? sessions : name === 'users' ? users : limits),
  };
  return { db, sessions, limits, users };
}

beforeAll(async () => {
  process.env.ADMIN_EMAIL = 'admin@example.test';
  process.env.ADMIN_PASSWORD_HASH = await bcrypt.hash(TEST_PASSWORD, 10);
  process.env.AUTH_SECRET = 'synthetic-auth-secret-for-test-only-0123456789';
});

afterAll(() => {
  for (const key of ENV_KEYS) {
    if (originalValues[key] === undefined) delete process.env[key];
    else process.env[key] = originalValues[key];
  }
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
});

describe('admin authentication primitives', () => {
  test('validates server-only configuration and bcrypt credentials', async () => {
    const config = getAdminConfig();
    expect(config.email).toBe('admin@example.test');
    await expect(verifyAdminCredentials('ADMIN@example.test', TEST_PASSWORD, config)).resolves.toBe(true);
    await expect(verifyAdminCredentials('someone@example.test', TEST_PASSWORD, config)).resolves.toBe(false);
    await expect(verifyAdminCredentials('admin@example.test', 'wrong password', config)).resolves.toBe(false);
    await expect(verifyAdminCredentials('admin@example.test', 'x'.repeat(73), config)).resolves.toBe(false);
  });

  test('fails closed when credentials, hash policy, or signing secret are incomplete', () => {
    const previousHash = process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_PASSWORD_HASH;
    expect(() => getAdminConfig()).toThrow('Admin authentication is not configured.');
    process.env.ADMIN_PASSWORD_HASH = previousHash;
    const previousSecret = process.env.AUTH_SECRET;
    process.env.AUTH_SECRET = 'too-short';
    expect(() => getAdminConfig()).toThrow('Admin authentication is not configured.');
    process.env.AUTH_SECRET = previousSecret;
  });

  test('creates an opaque session with an eight-hour expiry and accepts it only before expiry', async () => {
    const { db, sessions } = makeDatabase();
    const now = new Date('2026-11-07T12:00:00.000Z');
    const config = getAdminConfig();
    const created = await createAdminSession(db, config, now);

    expect(created.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(created.expiresAt).toEqual(new Date(now.getTime() + ADMIN_SESSION_TTL_MS));
    expect(sessions.insertOne).toHaveBeenCalledWith(expect.objectContaining({
      token_hash: expect.stringMatching(/^[a-f0-9]{64}$/),
      credential_fingerprint: expect.stringMatching(/^[a-f0-9]{64}$/),
      created_at: now,
      expires_at: created.expiresAt,
    }));
    expect(JSON.stringify(sessions.insertOne.mock.calls[0][0])).not.toContain(created.token);

    const storedSession = sessions.insertOne.mock.calls[0][0];
    sessions.findOne.mockImplementation(async (filter) => (
      filter.expires_at.$gt < created.expiresAt
        ? {
            expires_at: created.expiresAt,
            role: storedSession.role,
            credential_fingerprint: storedSession.credential_fingerprint,
          }
        : null
    ));
    getDb.mockResolvedValue(db);
    await expect(getAdminSessionFromToken(created.token, new Date(created.expiresAt.getTime() - 1)))
      .resolves.toEqual({ email: 'admin@example.test', expiresAt: created.expiresAt });
    await expect(getAdminSessionFromToken(created.token, created.expiresAt)).resolves.toBeNull();
    expect(sessions.findOne.mock.calls[0][0]).toHaveProperty('expires_at.$gt');
  });

  test('creates role sessions in the shared collection, validates account state, and enforces expiry', async () => {
    const { db, sessions, users } = makeDatabase();
    const now = new Date('2026-11-07T12:00:00.000Z');
    const user = {
      _id: new ObjectId(),
      email: 'client@example.test',
      email_normalized: 'client@example.test',
      full_name: 'Synthetic Client',
      role: 'client',
      status: 'approved',
      password_hash: await bcrypt.hash('Synthetic-role-password-2026', 10),
    };
    const created = await createUserSession(db, user, process.env.AUTH_SECRET, now);
    const storedSession = sessions.insertOne.mock.calls[0][0];
    users.findOne.mockResolvedValue(user);
    sessions.findOne.mockImplementation(async (filter) => (
      filter.expires_at.$gt < created.expiresAt ? { ...storedSession } : null
    ));
    getDb.mockResolvedValue(db);

    await expect(getAuthSessionFromToken(created.token, new Date(created.expiresAt.getTime() - 1)))
      .resolves.toMatchObject({ role: 'client', status: 'approved', email: 'client@example.test', fullName: 'Synthetic Client' });
    await expect(getAdminSessionFromToken(created.token, new Date(created.expiresAt.getTime() - 1))).resolves.toBeNull();
    await expect(getAuthSessionFromToken(created.token, created.expiresAt)).resolves.toBeNull();

    user.status = 'pending';
    await expect(getAuthSessionFromToken(created.token, new Date(created.expiresAt.getTime() - 2)))
      .resolves.toBeNull();
    expect(sessions.insertOne).toHaveBeenCalledWith(expect.objectContaining({ user_id: user._id, role: 'client' }));
  });

  test('sets HttpOnly, SameSite=Strict and Secure production cookies with the __Host prefix', () => {
    process.env.NODE_ENV = 'production';
    const cookie = buildAdminSessionCookie('synthetic-token');
    expect(getAdminCookieName()).toBe('__Host-bltech_admin_session');
    expect(cookie).toContain('__Host-bltech_admin_session=synthetic-token');
    expect(cookie).toContain('Path=/');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Strict');
    expect(cookie).toContain('Secure');
  });

  test('reads only the expected session cookie name from a request', () => {
    process.env.NODE_ENV = 'test';
    const request = new Request('http://localhost:3001/api/admin/enquiries', {
      headers: { cookie: 'other=ignored; bltech_admin_session=synthetic-session-token' },
    });
    expect(getAdminTokenFromRequest(request)).toBe('synthetic-session-token');
  });

  test('limits login attempts to five per fixed window and stores no raw address', async () => {
    const { db, limits } = makeDatabase();
    const now = new Date('2026-11-07T12:04:00.000Z');
    limits.findOneAndUpdate.mockImplementation(() => Promise.resolve({ count: 1 }));
    const results = [];
    for (let attempt = 0; attempt < ADMIN_LOGIN_RATE_LIMIT_MAX + 1; attempt += 1) {
      limits.findOneAndUpdate.mockImplementationOnce(() => Promise.resolve({ count: attempt + 1 }));
      results.push(await checkAdminLoginRateLimit(db, '203.0.113.42', process.env.AUTH_SECRET, now));
    }

    expect(results.slice(0, 5).every((result) => result.allowed)).toBe(true);
    expect(results[5].allowed).toBe(false);
    expect(results[5].retryAfterSeconds).toBeGreaterThan(0);
    const bucketId = limits.findOneAndUpdate.mock.calls[0][0]._id;
    expect(bucketId).not.toContain('203.0.113.42');
    expect(bucketId).toMatch(/^[a-f0-9]{64}:\d+$/);
  });
});

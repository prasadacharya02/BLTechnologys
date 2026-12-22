/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/contact-rate-limit', () => ({
  checkContactRateLimit: jest.fn(),
  getClientAddress: jest.fn(() => '203.0.113.10'),
}));

import { POST } from '../app/api/contact/route';
import { checkContactRateLimit } from '../lib/contact-rate-limit';
import { getDb } from '../lib/mongodb';

const validContact = {
  submissionId: '123e4567-e89b-42d3-a456-426614174000',
  name: 'Maya Rao',
  email: 'maya@example.com',
  phone: '+91 98765 43210',
  service: 'CCTV',
  message: 'Please contact me about a CCTV installation.',
};

function makeRequest(body, headers = {}) {
  return new Request('http://localhost:3001/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('POST /api/contact', () => {
  let db;
  let insertOne;
  let createIndex;

  beforeEach(() => {
    jest.clearAllMocks();
    insertOne = jest.fn().mockResolvedValue({ acknowledged: true, insertedId: 'private-object-id' });
    createIndex = jest.fn().mockResolvedValue('contacts_submission_id_unique');
    db = { collection: jest.fn(() => ({ createIndex, insertOne })) };
    getDb.mockResolvedValue(db);
    checkContactRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 900 });
  });

  test('validates required fields before attempting a database connection', async () => {
    const response = await POST(makeRequest({ name: '', phone: '', message: '' }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBe('Please enter your full name.');
    expect(getDb).not.toHaveBeenCalled();
    expect(insertOne).not.toHaveBeenCalled();
  });

  test('stores only normalized enquiry fields and returns no private data', async () => {
    const response = await POST(makeRequest({
      ...validContact,
      name: '  Maya   Rao ',
      phone: ' +91 98765 43210 ',
      message: 'Please contact me about CCTV.\r\nThank you.',
      companyWebsite: '',
    }));
    const body = await response.json();
    const savedDocument = insertOne.mock.calls[0][0];

    expect(response.status).toBe(201);
    expect(body).toEqual({ message: 'Your enquiry has been received.' });
    expect(JSON.stringify(body)).not.toMatch(/Maya|98765|maya@example\.com|private-object-id/i);
    expect(db.collection).toHaveBeenCalledWith('contacts');
    expect(createIndex).toHaveBeenCalledWith(
      { submission_id: 1 },
      expect.objectContaining({ unique: true, name: 'contacts_submission_id_unique' })
    );
    expect(checkContactRateLimit).toHaveBeenCalledWith(db, '203.0.113.10');
    expect(savedDocument).toMatchObject({
      name: 'Maya Rao',
      email: 'maya@example.com',
      phone: '+91 98765 43210',
      service: 'CCTV',
      message: 'Please contact me about CCTV.\nThank you.',
      submission_id: validContact.submissionId,
      status: 'new',
    });
    expect(savedDocument.created_at).toBeInstanceOf(Date);
    expect(savedDocument).not.toHaveProperty('companyWebsite');
    expect(savedDocument).not.toHaveProperty('ip');
  });

  test('preserves the original five-field form contract when no idempotency key is supplied', async () => {
    const { submissionId, ...legacyFields } = validContact;
    const response = await POST(makeRequest(legacyFields));
    const savedDocument = insertOne.mock.calls[0][0];

    expect(response.status).toBe(201);
    expect(savedDocument.submission_id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  test('deduplicates retries with the same submission ID without exposing stored data', async () => {
    const duplicateKeyError = new Error('private duplicate details');
    duplicateKeyError.code = 11000;
    duplicateKeyError.keyPattern = { submission_id: 1 };
    insertOne
      .mockResolvedValueOnce({ acknowledged: true, insertedId: 'private-object-id' })
      .mockRejectedValueOnce(duplicateKeyError);

    const firstResponse = await POST(makeRequest(validContact));
    const duplicateResponse = await POST(makeRequest(validContact));
    const duplicateBody = await duplicateResponse.json();

    expect(firstResponse.status).toBe(201);
    expect(duplicateResponse.status).toBe(200);
    expect(duplicateBody).toEqual({ duplicate: true, message: 'We already received this request.' });
    expect(JSON.stringify(duplicateBody)).not.toMatch(/Maya|98765|private-object-id/i);
    expect(insertOne).toHaveBeenCalledTimes(2);
  });

  test('returns 429 with Retry-After and does not save when rate limited', async () => {
    checkContactRateLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 67 });
    const response = await POST(makeRequest(validContact));
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('67');
    expect(body.error).toMatch(/Too many requests/i);
    expect(insertOne).not.toHaveBeenCalled();
  });

  test('does not persist a filled honeypot field', async () => {
    const response = await POST(makeRequest({ ...validContact, companyWebsite: 'https://bot.example' }));

    expect(response.status).toBe(202);
    expect(getDb).not.toHaveBeenCalled();
    expect(insertOne).not.toHaveBeenCalled();
  });

  test('rejects non-JSON, malformed and oversized request bodies', async () => {
    const nonJson = await POST(makeRequest(JSON.stringify(validContact), { 'content-type': 'text/plain' }));
    const malformed = await POST(makeRequest('{'));
    const oversized = await POST(makeRequest('x'.repeat(8193)));

    expect(nonJson.status).toBe(415);
    expect(malformed.status).toBe(400);
    expect(oversized.status).toBe(413);
    expect(getDb).not.toHaveBeenCalled();
  });

  test('returns a generic service error and logs no database message when insertion fails', async () => {
    insertOne.mockRejectedValue(new Error('private database details'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});

    const response = await POST(makeRequest(validContact));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.error).toMatch(/could not send your request/i);
    expect(JSON.stringify(body)).not.toContain('private database details');
    expect(log).toHaveBeenCalledWith('[contact-api] Submission failed.', { errorName: 'Error' });
    log.mockRestore();
  });

  test('does not report success for an unacknowledged database write', async () => {
    insertOne.mockResolvedValue({ acknowledged: false });
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const response = await POST(makeRequest(validContact));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.error).toMatch(/could not send your request/i);
    log.mockRestore();
  });

  test('returns a generic service error when the database or rate limiter is unavailable', async () => {
    getDb.mockRejectedValueOnce(new Error('private connection details'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const connectionFailure = await POST(makeRequest(validContact));
    expect(connectionFailure.status).toBe(503);

    getDb.mockResolvedValue(db);
    checkContactRateLimit.mockRejectedValueOnce(new Error('private limiter details'));
    const rateLimitFailure = await POST(makeRequest(validContact));
    expect(rateLimitFailure.status).toBe(503);
    expect(insertOne).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledTimes(2);
    log.mockRestore();
  });
});

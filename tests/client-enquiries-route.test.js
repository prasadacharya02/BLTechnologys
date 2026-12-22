/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/admin-auth', () => ({ getAuthSessionFromRequest: jest.fn() }));
jest.mock('../lib/contact-rate-limit', () => ({
  checkContactRateLimit: jest.fn(),
  getClientAddress: jest.fn(() => 'synthetic-client-address'),
}));

import { ObjectId } from 'mongodb';
import { GET, POST } from '../app/api/client/enquiries/route';
import { getDb } from '../lib/mongodb';
import { getAuthSessionFromRequest } from '../lib/admin-auth';
import { checkContactRateLimit } from '../lib/contact-rate-limit';

const CLIENT_ID = '507f1f77bcf86cd799439011';
const SUBMISSION_ID = '123e4567-e89b-42d3-a456-426614174000';

function makeGetRequest() {
  return new Request('http://localhost:3001/api/client/enquiries', { method: 'GET' });
}

function makePostRequest(body, { origin = 'http://localhost:3001' } = {}) {
  return new Request('http://localhost:3001/api/client/enquiries', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(origin ? { origin } : {}),
    },
    body: JSON.stringify(body),
  });
}

function setupDatabase({ documents = [], insertResult, insertError, duplicateDocument } = {}) {
  const cursor = {
    sort: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    toArray: jest.fn().mockResolvedValue(documents),
  };
  const collection = {
    createIndex: jest.fn().mockResolvedValue('created-index'),
    find: jest.fn(() => cursor),
    findOne: jest.fn().mockResolvedValue(duplicateDocument || null),
    insertOne: jest.fn(insertError
      ? () => Promise.reject(insertError)
      : () => Promise.resolve(insertResult || {
        acknowledged: true,
        insertedId: new ObjectId('507f1f77bcf86cd799439099'),
      })),
  };
  const db = { collection: jest.fn(() => collection) };
  getDb.mockResolvedValue(db);
  return { db, collection, cursor };
}

beforeEach(() => {
  jest.clearAllMocks();
  getAuthSessionFromRequest.mockResolvedValue({
    role: 'client',
    status: 'approved',
    userId: CLIENT_ID,
    fullName: 'Synthetic Client',
    email: 'synthetic.client@example.test',
  });
  checkContactRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 0 });
});

describe('GET /api/client/enquiries', () => {
  test('rejects unauthenticated access before touching the database', async () => {
    getAuthSessionFromRequest.mockResolvedValue(null);
    const response = await GET(makeGetRequest());

    expect(response.status).toBe(401);
    expect((await response.json()).error).toBe('Authentication required.');
    expect(getDb).not.toHaveBeenCalled();
  });

  test('rejects Partner sessions and filters results to the authenticated Client owner', async () => {
    getAuthSessionFromRequest.mockResolvedValueOnce({ role: 'partner', userId: CLIENT_ID });
    const denied = await GET(makeGetRequest());
    expect(denied.status).toBe(403);
    expect(getDb).not.toHaveBeenCalled();

    getAuthSessionFromRequest.mockResolvedValue({ role: 'client', userId: CLIENT_ID });
    const document = {
      _id: new ObjectId('507f1f77bcf86cd799439099'),
      service: 'CCTV',
      created_at: new Date('2026-10-09T09:30:00.000Z'),
      status: 'reviewed',
      client_user_id: new ObjectId('507f1f77bcf86cd799439022'),
      message: 'Private request details must not be returned.',
    };
    const { collection } = setupDatabase({ documents: [document] });
    const response = await GET(makeGetRequest());
    const body = await response.json();
    const filter = collection.find.mock.calls[0][0];

    expect(response.status).toBe(200);
    expect(filter.client_user_id.toHexString()).toBe(CLIENT_ID);
    expect(filter.enquiry_type).toBe('client_service');
    expect(body.data).toEqual([{
      id: '507f1f77bcf86cd799439099',
      service: 'CCTV',
      status: 'reviewed',
      createdAt: '2026-10-09T09:30:00.000Z',
    }]);
    expect(JSON.stringify(body)).not.toContain('Private request details');
    expect(JSON.stringify(body)).not.toContain('client_user_id');
  });
});

describe('POST /api/client/enquiries', () => {
  test('rejects unauthenticated and cross-origin submissions without database access', async () => {
    getAuthSessionFromRequest.mockResolvedValue(null);
    const unauthenticated = await POST(makePostRequest({ serviceId: 'cctv-surveillance', phone: '1234567890', message: 'Synthetic enquiry request', submissionId: SUBMISSION_ID }));
    expect(unauthenticated.status).toBe(401);

    getAuthSessionFromRequest.mockResolvedValue({ role: 'client', userId: CLIENT_ID });
    const crossOrigin = await POST(makePostRequest(
      { serviceId: 'cctv-surveillance', phone: '1234567890', message: 'Synthetic enquiry request', submissionId: SUBMISSION_ID },
      { origin: 'https://attacker.example' }
    ));
    expect(crossOrigin.status).toBe(403);
    expect(getDb).not.toHaveBeenCalled();
  });

  test('rejects unsupported identity fields and invalid services before database access', async () => {
    const forgedIdentity = await POST(makePostRequest({
      name: 'Forged Name',
      email: 'forged@example.test',
      serviceId: 'cctv-surveillance',
      phone: '1234567890',
      message: 'Synthetic enquiry request',
      submissionId: SUBMISSION_ID,
    }));
    expect(forgedIdentity.status).toBe(400);

    const invalidService = await POST(makePostRequest({
      serviceId: 'https://attacker.example',
      phone: '1234567890',
      message: 'Synthetic enquiry request',
      submissionId: SUBMISSION_ID,
    }));
    expect(invalidService.status).toBe(400);

    const unverifiedService = await POST(makePostRequest({
      serviceId: 'data-recovery',
      phone: '1234567890',
      message: 'Synthetic request for an unverified service.',
      submissionId: SUBMISSION_ID,
    }));
    expect(unverifiedService.status).toBe(400);
    expect(getDb).not.toHaveBeenCalled();
  });

  test('persists only a validated enquiry linked to the signed-in Client and returns the saved reference', async () => {
    const { collection } = setupDatabase();
    const response = await POST(makePostRequest({
      serviceId: 'cctv-surveillance',
      phone: '+91 98765 43210',
      message: 'Please arrange a CCTV site assessment next week.',
      submissionId: SUBMISSION_ID,
    }));
    const body = await response.json();
    const document = collection.insertOne.mock.calls[0][0];

    expect(response.status).toBe(201);
    expect(body.data).toMatchObject({
      id: '507f1f77bcf86cd799439099',
      service: 'CCTV',
      status: 'new',
    });
    expect(document).toMatchObject({
      name: 'Synthetic Client',
      email: 'synthetic.client@example.test',
      phone: '+91 98765 43210',
      service: 'CCTV',
      submission_id: SUBMISSION_ID,
      status: 'new',
      enquiry_type: 'client_service',
    });
    expect(document.client_user_id.toHexString()).toBe(CLIENT_ID);
    expect(document.message).toBe('Please arrange a CCTV site assessment next week.');
    expect(checkContactRateLimit).toHaveBeenCalledTimes(1);
    expect(collection.createIndex).toHaveBeenCalledTimes(2);
  });

  test('returns the owner-scoped saved record on an idempotent retry', async () => {
    const existing = {
      _id: new ObjectId('507f1f77bcf86cd799439088'),
      service: 'CCTV',
      created_at: new Date('2026-10-09T10:00:00.000Z'),
      status: 'new',
    };
    const { collection } = setupDatabase({
      insertError: { code: 11000, keyPattern: { submission_id: 1 } },
      duplicateDocument: existing,
    });
    const response = await POST(makePostRequest({
      serviceId: 'cctv-surveillance',
      phone: '9876543210',
      message: 'Please arrange a CCTV site assessment next week.',
      submissionId: SUBMISSION_ID,
    }));
    const body = await response.json();
    const filter = collection.findOne.mock.calls[0][0];

    expect(response.status).toBe(200);
    expect(body.duplicate).toBe(true);
    expect(body.data.id).toBe('507f1f77bcf86cd799439088');
    expect(filter.client_user_id.toHexString()).toBe(CLIENT_ID);
    expect(filter.submission_id).toBe(SUBMISSION_ID);
  });

  test('reports rate-limit rejection without writing an enquiry', async () => {
    const { collection } = setupDatabase();
    checkContactRateLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 42 });
    const response = await POST(makePostRequest({
      serviceId: 'cctv-surveillance',
      phone: '9876543210',
      message: 'Please arrange a CCTV site assessment next week.',
      submissionId: SUBMISSION_ID,
    }));

    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('42');
    expect(collection.insertOne).not.toHaveBeenCalled();
  });
});

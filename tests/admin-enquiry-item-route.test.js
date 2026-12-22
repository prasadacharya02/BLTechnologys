/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/admin-auth', () => ({ getAuthSessionFromRequest: jest.fn() }));

import { GET, DELETE } from '../app/api/admin/enquiries/[id]/route';
import { ObjectId } from 'mongodb';
import { getDb } from '../lib/mongodb';
import { getAuthSessionFromRequest } from '../lib/admin-auth';

const ID = '507f1f77bcf86cd799439011';
function request(method = 'GET', headers = {}) {
  return new Request(`http://localhost:3001/api/admin/enquiries/${ID}`, {
    method,
    headers: { origin: 'http://localhost:3001', ...headers },
  });
}
function context(id = ID) {
  return { params: Promise.resolve({ id }) };
}
function setupDatabase(document = null) {
  const findOne = jest.fn().mockResolvedValue(document);
  const deleteOne = jest.fn().mockResolvedValue({ deletedCount: 1 });
  const collection = { findOne, deleteOne };
  const db = { collection: jest.fn(() => collection) };
  getDb.mockResolvedValue(db);
  return { db, collection, findOne, deleteOne };
}

beforeEach(() => {
  jest.clearAllMocks();
  getAuthSessionFromRequest.mockResolvedValue({ email: 'admin@example.test', role: 'admin' });
});

describe('protected admin enquiry detail and delete routes', () => {
  test('returns a single authorized enquiry without raw MongoDB fields', async () => {
    const document = {
      _id: new ObjectId(ID),
      name: 'Synthetic Contact',
      email: 'synthetic@example.invalid',
      phone: '0000000000',
      service: 'Other',
      message: 'Synthetic full enquiry message.',
      created_at: new Date('2026-11-07T12:00:00.000Z'),
      submission_id: 'private-submission-key',
      status: 'new',
    };
    const { findOne } = setupDatabase(document);
    const response = await GET(request(), context());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toMatchObject({ id: ID, name: 'Synthetic Contact', message: 'Synthetic full enquiry message.' });
    expect(body.data).not.toHaveProperty('_id');
    expect(body.data).not.toHaveProperty('submission_id');
    expect(JSON.stringify(body)).not.toContain('private-submission-key');
    expect(findOne).toHaveBeenCalledWith(
      { _id: new ObjectId(ID) },
      expect.objectContaining({ projection: expect.objectContaining({ message: 1, _id: 1 }) })
    );
  });

  test('requires authentication for detail and delete access', async () => {
    getAuthSessionFromRequest.mockResolvedValue(null);
    const { findOne, deleteOne } = setupDatabase(null);
    const detail = await GET(request(), context());
    const deletion = await DELETE(request('DELETE'), context());

    expect(detail.status).toBe(401);
    expect(deletion.status).toBe(401);
    expect(findOne).not.toHaveBeenCalled();
    expect(deleteOne).not.toHaveBeenCalled();
  });

  test('rejects malformed ObjectIds before any MongoDB access', async () => {
    const response = await GET(request(), context('not-an-object-id'));
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.error).toBe('Invalid enquiry ID.');
    expect(getDb).not.toHaveBeenCalled();
  });

  test('requires same-origin protection for deletion and deletes the requested ObjectId', async () => {
    const { deleteOne } = setupDatabase();
    const crossOrigin = await DELETE(request('DELETE', { origin: 'https://attacker.example' }), context());
    expect(crossOrigin.status).toBe(403);
    expect(deleteOne).not.toHaveBeenCalled();

    const response = await DELETE(request('DELETE'), context());
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true });
    expect(deleteOne).toHaveBeenCalledWith({ _id: new ObjectId(ID) });
  });

  test('returns 404 for missing records', async () => {
    setupDatabase(null);
    const response = await GET(request(), context());
    expect(response.status).toBe(404);
  });
});

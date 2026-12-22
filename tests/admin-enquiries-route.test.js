/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/admin-auth', () => ({ getAuthSessionFromRequest: jest.fn() }));

import { GET } from '../app/api/admin/enquiries/route';
import { ObjectId } from 'mongodb';
import { getDb } from '../lib/mongodb';
import { getAuthSessionFromRequest } from '../lib/admin-auth';
import { decodeAdminSearchHeader } from '../lib/admin-enquiries';

function makeRequest(query = '', headers = {}) {
  return new Request(`http://localhost:3001/api/admin/enquiries${query ? `?${query}` : ''}`, { method: 'GET', headers });
}

function setupDatabase(documents = []) {
  const countDocuments = jest.fn(async (filter) => {
    if (!filter || Object.keys(filter).length === 0) return 42;
    if (filter.$or?.some((clause) => clause.status === 'new')) return 11;
    if (filter.created_at?.$gte) return 6;
    return 23;
  });
  const cursor = {
    sort: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    toArray: jest.fn().mockResolvedValue(documents),
  };
  const find = jest.fn(() => cursor);
  const collection = { countDocuments, find };
  const db = { collection: jest.fn(() => collection) };
  getDb.mockResolvedValue(db);
  return { db, collection, countDocuments, find, cursor };
}

beforeEach(() => {
  jest.clearAllMocks();
  getAuthSessionFromRequest.mockResolvedValue({ email: 'admin@example.test', role: 'admin' });
});

describe('GET /api/admin/enquiries', () => {
  test('decodes UTF-8 search headers safely, including non-ASCII terms', () => {
    const term = 'ಸಿಂಥೆಟಿಕ್ enquiry';
    const encoded = Buffer.from(term, 'utf8').toString('base64url');
    expect(decodeAdminSearchHeader(encoded)).toEqual({ ok: true, search: term });
    expect(decodeAdminSearchHeader('%%%')).toEqual({ ok: false });
    expect(decodeAdminSearchHeader('a'.repeat(401))).toEqual({ ok: false });
  });

  test('rejects unauthenticated access before querying MongoDB', async () => {
    getAuthSessionFromRequest.mockResolvedValue(null);
    const response = await GET(makeRequest());
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe('Authentication required.');
    expect(getDb).not.toHaveBeenCalled();
  });

  test('rejects authenticated client sessions from the admin enquiry API', async () => {
    getAuthSessionFromRequest.mockResolvedValueOnce({ email: 'client@example.test', role: 'client' });
    const response = await GET(makeRequest());
    expect(response.status).toBe(403);
    expect(getDb).not.toHaveBeenCalled();
  });

  test('returns only projected, serialized enquiry fields with overview statistics', async () => {
    const document = {
      _id: new ObjectId('507f1f77bcf86cd799439011'),
      name: 'Synthetic Checkpoint Contact',
      email: 'checkpoint@example.invalid',
      phone: '0000000000',
      service: 'Other',
      message: 'Synthetic private message for dashboard tests.',
      created_at: new Date('2026-11-07T10:00:00.000Z'),
      submission_id: 'private-idempotency-field',
      status: 'new',
    };
    const { countDocuments, find } = setupDatabase([document]);
    const response = await GET(makeRequest());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual([expect.objectContaining({
      id: '507f1f77bcf86cd799439011',
      name: 'Synthetic Checkpoint Contact',
      email: 'checkpoint@example.invalid',
      messagePreview: 'Synthetic private message for dashboard tests.',
      status: 'new',
    })]);
    expect(body.stats).toEqual({ total: 42, new: 11, recent7Days: 6 });
    expect(body.pagination).toMatchObject({ page: 1, limit: 10, total: 42, totalPages: 5 });
    expect(JSON.stringify(body)).not.toContain('submission_id');
    expect(JSON.stringify(body)).not.toContain('private-idempotency-field');
    expect(find).toHaveBeenCalledWith({}, expect.objectContaining({ projection: expect.objectContaining({ _id: 1, message: 1 }) }));
    expect(countDocuments).toHaveBeenCalledTimes(4);
  });

  test('validates pagination and escapes search input before building Mongo filters', async () => {
    const { find, cursor } = setupDatabase([]);
    const invalid = await GET(makeRequest('page=0&limit=999'));
    const privateSearchInUrl = await GET(makeRequest('search=synthetic%40example.invalid'));
    expect(invalid.status).toBe(400);
    expect(privateSearchInUrl.status).toBe(400);
    expect(getDb).not.toHaveBeenCalled();

    const valid = await GET(makeRequest('page=2&limit=25&from=2026-11-01&to=2026-11-07', { 'x-admin-search': Buffer.from('a.*', 'utf8').toString('base64url') }));
    const body = await valid.json();
    const filter = find.mock.calls[0][0];
    const searchClause = filter.$and.find((clause) => clause.$or);
    const searchPattern = searchClause.$or[0].name;

    expect(valid.status).toBe(200);
    expect(body.pagination).toMatchObject({ page: 2, limit: 25 });
    expect(cursor.skip).toHaveBeenCalledWith(25);
    expect(cursor.limit).toHaveBeenCalledWith(25);
    expect(searchPattern.source).toBe('a\\.\\*');
    expect(filter.$and.some((clause) => clause.created_at?.$gte instanceof Date)).toBe(true);
    expect(filter.$and.some((clause) => clause.created_at?.$lt instanceof Date)).toBe(true);
  });
});

/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/admin-auth', () => ({ getAuthSessionFromRequest: jest.fn() }));
jest.mock('../lib/users', () => ({
  decideRegistration: jest.fn(),
  listRegistrations: jest.fn(),
}));

import { GET } from '../app/api/admin/registrations/route';
import { PATCH } from '../app/api/admin/registrations/[id]/route';
import { getDb } from '../lib/mongodb';
import { getAuthSessionFromRequest } from '../lib/admin-auth';
import { decideRegistration, listRegistrations } from '../lib/users';

function getRequest(query = '') {
  return new Request(`http://localhost:3001/api/admin/registrations${query ? `?${query}` : ''}`);
}

function patchRequest(body, headers = {}) {
  return new Request('http://localhost:3001/api/admin/registrations/507f1f77bcf86cd799439011', {
    method: 'PATCH',
    headers: { origin: 'http://localhost:3001', 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  getAuthSessionFromRequest.mockResolvedValue({ email: 'admin@example.test', role: 'admin' });
  getDb.mockResolvedValue({ collection: jest.fn() });
  listRegistrations.mockResolvedValue({
    ok: true,
    data: [{ id: '507f1f77bcf86cd799439011', fullName: 'Synthetic Partner', email: 'partner@example.test', role: 'partner', status: 'pending' }],
    pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
  });
  decideRegistration.mockResolvedValue({ ok: true, account: { id: '507f1f77bcf86cd799439011', status: 'approved' } });
});

describe('admin registration approval APIs', () => {
  test('requires an authenticated admin before listing requests', async () => {
    getAuthSessionFromRequest.mockResolvedValueOnce(null);
    const response = await GET(getRequest());
    expect(response.status).toBe(401);
    expect(getDb).not.toHaveBeenCalled();
  });

  test('rejects client sessions on administrator registration APIs', async () => {
    getAuthSessionFromRequest.mockResolvedValueOnce({ email: 'client@example.test', role: 'client' });
    const response = await GET(getRequest());
    expect(response.status).toBe(403);
    expect(getDb).not.toHaveBeenCalled();
  });

  test('returns pending registration summaries without requiring full account records', async () => {
    const response = await GET(getRequest('page=2&limit=10'));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.data[0]).toMatchObject({ role: 'partner', status: 'pending' });
    expect(body.pagination).toMatchObject({ page: 1, total: 1 });
    expect(listRegistrations).toHaveBeenCalledWith(expect.any(Object), expect.any(URLSearchParams));
  });

  test('approves an account only via same-origin admin mutation with an explicit decision', async () => {
    const response = await PATCH(patchRequest({ decision: 'approve' }), {
      params: Promise.resolve({ id: '507f1f77bcf86cd799439011' }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { id: '507f1f77bcf86cd799439011', status: 'approved' } });
    expect(decideRegistration).toHaveBeenCalledWith(
      expect.any(Object),
      '507f1f77bcf86cd799439011',
      'approve',
      'admin@example.test'
    );

    const crossOrigin = await PATCH(patchRequest({ decision: 'reject' }, { origin: 'https://attacker.example' }), {
      params: Promise.resolve({ id: '507f1f77bcf86cd799439011' }),
    });
    expect(crossOrigin.status).toBe(403);
  });

  test('rejects unknown mutation fields and keeps failed reviews generic', async () => {
    const invalid = await PATCH(patchRequest({ decision: 'approve', role: 'admin' }), {
      params: Promise.resolve({ id: '507f1f77bcf86cd799439011' }),
    });
    expect(invalid.status).toBe(400);
    expect(decideRegistration).not.toHaveBeenCalled();

    decideRegistration.mockResolvedValueOnce({ ok: false, status: 409, error: 'This registration has already been reviewed.' });
    const conflict = await PATCH(patchRequest({ decision: 'approve' }), {
      params: Promise.resolve({ id: '507f1f77bcf86cd799439011' }),
    });
    expect(conflict.status).toBe(409);
  });
});

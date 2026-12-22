/** @jest-environment node */

jest.mock('../lib/admin-auth', () => ({ getAuthSessionFromRequest: jest.fn() }));

import { GET } from '../app/api/auth/me/route';
import { getAuthSessionFromRequest } from '../lib/admin-auth';

function request() {
  return new Request('http://localhost:3001/api/auth/me');
}

beforeEach(() => jest.clearAllMocks());

test('returns only the current server-validated account profile', async () => {
  getAuthSessionFromRequest.mockResolvedValue({
    email: 'client@example.test',
    fullName: 'Synthetic Client',
    role: 'client',
    status: 'approved',
    userId: 'private-internal-id',
  });
  const response = await GET(request());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    data: { email: 'client@example.test', fullName: 'Synthetic Client', role: 'client', status: 'approved' },
  });
  expect(response.headers.get('cache-control')).toContain('no-store');
});

test('requires a live session for profile access', async () => {
  getAuthSessionFromRequest.mockResolvedValue(null);
  const response = await GET(request());
  expect(response.status).toBe(401);
  expect((await response.json()).error).toBe('Authentication required.');
});

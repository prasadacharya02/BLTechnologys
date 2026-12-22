/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/admin-auth', () => ({
  buildClearedAdminSessionCookie: jest.fn(() => 'bltech_admin_session=; Max-Age=0; HttpOnly'),
  getAdminTokenFromRequest: jest.fn(() => ''),
  getAuthSecret: jest.fn(() => 'synthetic-auth-secret-for-test-only-0123456789'),
  revokeAuthSession: jest.fn(),
}));

import { POST } from '../app/api/admin/logout/route';
import { getDb } from '../lib/mongodb';
import { getAdminTokenFromRequest, getAuthSecret, revokeAuthSession } from '../lib/admin-auth';

function makeRequest(headers = {}) {
  return new Request('http://localhost:3001/api/admin/logout', {
    method: 'POST',
    headers: { origin: 'http://localhost:3001', ...headers },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  getAdminTokenFromRequest.mockReturnValue('');
  getAuthSecret.mockReturnValue('synthetic-auth-secret-for-test-only-0123456789');
  getDb.mockResolvedValue({ collection: jest.fn() });
});

test('clears an absent session cookie idempotently', async () => {
  const response = await POST(makeRequest());
  expect(response.status).toBe(200);
  expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
  expect(getDb).not.toHaveBeenCalled();
});

test('revokes the server-side session and clears the cookie', async () => {
  getAdminTokenFromRequest.mockReturnValue('synthetic-session-token');
  const db = { collection: jest.fn() };
  getDb.mockResolvedValue(db);
  const secret = 'synthetic-auth-secret-for-test-only-0123456789';
  const response = await POST(makeRequest());
  const body = await response.json();

  expect(response.status).toBe(200);
  expect(body).toEqual({ ok: true });
  expect(revokeAuthSession).toHaveBeenCalledWith(db, 'synthetic-session-token', secret);
  expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
});

test('rejects cross-origin logout requests', async () => {
  const response = await POST(makeRequest({ origin: 'https://attacker.example' }));
  expect(response.status).toBe(403);
  expect(getDb).not.toHaveBeenCalled();
});

test('clears the browser cookie even if server-side revocation is temporarily unavailable', async () => {
  getAdminTokenFromRequest.mockReturnValue('synthetic-session-token');
  getDb.mockRejectedValue(new Error('private database message'));
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  const response = await POST(makeRequest());
  const body = await response.json();

  expect(response.status).toBe(503);
  expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
  expect(JSON.stringify(body)).not.toContain('private database message');
  expect(log).toHaveBeenCalledWith('[admin:logout] Request failed.', { errorName: 'Error' });
  log.mockRestore();
});

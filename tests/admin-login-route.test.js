/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/contact-rate-limit', () => ({ getClientAddress: jest.fn(() => '203.0.113.77') }));
jest.mock('../lib/admin-auth', () => ({
  AUTH_ROLES: ['admin', 'client', 'partner'],
  buildAdminSessionCookie: jest.fn((token) => `bltech_admin_session=${token}; HttpOnly; SameSite=Strict`),
  buildClearedAdminSessionCookie: jest.fn(() => 'bltech_admin_session=; Max-Age=0'),
  checkAdminLoginRateLimit: jest.fn(),
  checkRegistrationRateLimit: jest.fn(),
  createAdminSession: jest.fn(),
  createUserSession: jest.fn(),
  getAdminConfig: jest.fn(),
  getAdminTokenFromRequest: jest.fn(() => ''),
  getAuthSecret: jest.fn(),
  getAuthSessionFromRequest: jest.fn(),
  revokeAuthSession: jest.fn(),
  verifyAdminCredentials: jest.fn(),
}));
jest.mock('../lib/users', () => ({
  findUserForLogin: jest.fn(),
  normalizeAccountEmail: (value) => typeof value === 'string' ? value.normalize('NFKC').trim().toLowerCase() : '',
}));

import { POST } from '../app/api/admin/login/route';
import { getDb } from '../lib/mongodb';
import {
  buildAdminSessionCookie,
  checkAdminLoginRateLimit,
  createAdminSession,
  getAdminConfig,
  getAdminTokenFromRequest,
  getAuthSecret,
  revokeAuthSession,
  verifyAdminCredentials,
} from '../lib/admin-auth';

const config = {
  email: 'admin@example.test',
  passwordHash: '$2b$12$synthetic-hash-only-for-route-test',
  secret: 'synthetic-auth-secret-for-test-only-0123456789',
};

function makeRequest(body, headers = {}) {
  return new Request('http://localhost:3001/api/admin/login', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'http://localhost:3001',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  getAdminConfig.mockReturnValue(config);
  getAuthSecret.mockReturnValue(config.secret);
  getAdminTokenFromRequest.mockReturnValue('');
  getDb.mockResolvedValue({ collection: jest.fn() });
  checkAdminLoginRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 900 });
  verifyAdminCredentials.mockResolvedValue(true);
  createAdminSession.mockResolvedValue({ token: 'synthetic-session-token' });
});

describe('POST /api/admin/login', () => {
  test('creates a backward-compatible session cookie after valid credentials', async () => {
    const response = await POST(makeRequest({ email: 'ADMIN@example.test', password: 'synthetic-password' }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true });
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    expect(response.headers.get('set-cookie')).toContain('SameSite=Strict');
    expect(verifyAdminCredentials).toHaveBeenCalledWith('admin@example.test', 'synthetic-password', config);
    expect(createAdminSession).toHaveBeenCalledWith(expect.any(Object), config);
    expect(JSON.stringify(body)).not.toContain('synthetic-password');
  });

  test('rejects an invalid password with a generic response and does not create a session', async () => {
    verifyAdminCredentials.mockResolvedValue(false);
    const response = await POST(makeRequest({ email: 'admin@example.test', password: 'wrong-synthetic-password' }));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe('Invalid email or password.');
    expect(JSON.stringify(body)).not.toMatch(/admin@example\.test|wrong-synthetic-password/i);
    expect(createAdminSession).not.toHaveBeenCalled();
  });

  test('validates request shape and same-origin CSRF protection before database access', async () => {
    const invalidBody = await POST(makeRequest({ email: 'admin@example.test', password: 42 }));
    const crossOrigin = await POST(makeRequest(
      { email: 'admin@example.test', password: 'synthetic-password' },
      { origin: 'https://attacker.example' }
    ));

    expect(invalidBody.status).toBe(400);
    expect(crossOrigin.status).toBe(403);
    expect(getDb).not.toHaveBeenCalled();
  });

  test('applies a Retry-After response to rate-limited login attempts', async () => {
    checkAdminLoginRateLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 73 });
    const response = await POST(makeRequest({ email: 'admin@example.test', password: 'synthetic-password' }));

    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('73');
    expect(verifyAdminCredentials).not.toHaveBeenCalled();
    expect(createAdminSession).not.toHaveBeenCalled();
  });

  test('rotates an existing session after successful login', async () => {
    getAdminTokenFromRequest.mockReturnValue('previous-session-token');
    const db = { collection: jest.fn() };
    getDb.mockResolvedValue(db);
    const response = await POST(makeRequest({ email: 'admin@example.test', password: 'synthetic-password' }));

    expect(response.status).toBe(200);
    expect(revokeAuthSession).toHaveBeenCalledWith(db, 'previous-session-token', config.secret);
    expect(buildAdminSessionCookie).toHaveBeenCalledWith('synthetic-session-token');
  });

  test('fails closed with a generic error when MongoDB is unavailable', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    getDb.mockRejectedValueOnce(new Error('private mongodb connection details'));
    const response = await POST(makeRequest({ email: 'admin@example.test', password: 'synthetic-password' }));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(JSON.stringify(body)).not.toContain('private mongodb connection details');
    expect(log).toHaveBeenCalledWith('[admin:login] Request failed.', { errorName: 'Error' });
    log.mockRestore();
  });
});

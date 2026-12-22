/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/contact-rate-limit', () => ({ getClientAddress: jest.fn(() => '203.0.113.93') }));
jest.mock('../lib/admin-auth', () => ({
  AUTH_ROLES: ['admin', 'client', 'partner'],
  buildAdminSessionCookie: jest.fn((token) => `bltech_admin_session=${token}; HttpOnly; SameSite=Strict`),
  buildClearedAdminSessionCookie: jest.fn(() => 'bltech_admin_session=; Max-Age=0'),
  checkAdminLoginRateLimit: jest.fn(),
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

import bcrypt from 'bcryptjs';
import { handleLogin } from '../lib/auth-handlers';
import { getDb } from '../lib/mongodb';
import {
  buildAdminSessionCookie,
  checkAdminLoginRateLimit,
  createUserSession,
  getAdminConfig,
  getAdminTokenFromRequest,
  getAuthSecret,
  revokeAuthSession,
} from '../lib/admin-auth';
import { findUserForLogin } from '../lib/users';

const SECRET = 'synthetic-auth-secret-for-test-only-0123456789';
const PASSWORD = 'Synthetic-role-password-2026';
let clientHash;
let partnerHash;
let adminHash;

function request(body, { path = '/api/auth/login', cookie = '' } = {}) {
  return new Request(`http://localhost:3001${path}`, {
    method: 'POST',
    headers: {
      origin: 'http://localhost:3001',
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

function clientAccount(status = 'approved') {
  return {
    _id: 'synthetic-client-id',
    full_name: 'Synthetic Client',
    email: 'client@example.test',
    email_normalized: 'client@example.test',
    role: 'client',
    status,
    password_hash: clientHash,
  };
}

beforeAll(async () => {
  clientHash = await bcrypt.hash(PASSWORD, 10);
  partnerHash = await bcrypt.hash(PASSWORD, 10);
  adminHash = await bcrypt.hash(PASSWORD, 10);
});

beforeEach(() => {
  jest.clearAllMocks();
  getAuthSecret.mockReturnValue(SECRET);
  getAdminTokenFromRequest.mockReturnValue('');
  getDb.mockResolvedValue({ collection: jest.fn() });
  checkAdminLoginRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 900 });
  createUserSession.mockResolvedValue({ token: 'synthetic-role-session-token' });
  getAdminConfig.mockImplementation(() => { throw new Error('legacy admin not configured'); });
});

describe('role-aware sign-in', () => {
  test('allows an approved client and creates a shared role session', async () => {
    findUserForLogin.mockResolvedValue(clientAccount('approved'));
    const response = await handleLogin(request({ email: 'CLIENT@example.test', password: PASSWORD, role: 'client' }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true, role: 'client' });
    expect(findUserForLogin).toHaveBeenCalledWith(expect.any(Object), 'client@example.test', 'client');
    expect(createUserSession).toHaveBeenCalledWith(expect.any(Object), expect.objectContaining({ role: 'client', status: 'approved' }), SECRET);
    expect(buildAdminSessionCookie).toHaveBeenCalledWith('synthetic-role-session-token');
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
  });

  test('rejects incorrect passwords with a generic message and no session', async () => {
    findUserForLogin.mockResolvedValue(clientAccount('approved'));
    const response = await handleLogin(request({ email: 'client@example.test', password: 'Wrong-Synthetic-Pass-2026', role: 'client' }));
    const body = await response.json();
    expect(response.status).toBe(401);
    expect(body.error).toBe('Invalid email or password.');
    expect(JSON.stringify(body)).not.toContain('client@example.test');
    expect(createUserSession).not.toHaveBeenCalled();
  });

  test('blocks a correct password for a pending account until admin approval', async () => {
    findUserForLogin.mockResolvedValue(clientAccount('pending'));
    const response = await handleLogin(request({ email: 'client@example.test', password: PASSWORD, role: 'client' }));
    expect(response.status).toBe(403);
    expect((await response.json()).error).toContain('awaiting administrator approval');
    expect(createUserSession).not.toHaveBeenCalled();
  });

  test('blocks a rejected account from signing in after a correct password', async () => {
    findUserForLogin.mockResolvedValue(clientAccount('rejected'));
    const response = await handleLogin(request({ email: 'client@example.test', password: PASSWORD, role: 'client' }));
    expect(response.status).toBe(403);
    expect((await response.json()).error).toContain('was not approved');
    expect(createUserSession).not.toHaveBeenCalled();
  });

  test('rejects cross-role credential selection and unsupported role values', async () => {
    findUserForLogin.mockResolvedValue(null);
    const wrongRole = await handleLogin(request({ email: 'client@example.test', password: PASSWORD, role: 'partner' }));
    const invalidRole = await handleLogin(request({ email: 'client@example.test', password: PASSWORD, role: 'superuser' }));
    expect(wrongRole.status).toBe(401);
    expect(invalidRole.status).toBe(400);
    expect(createUserSession).not.toHaveBeenCalled();
  });

  test('allows an approved partner only through the partner role', async () => {
    findUserForLogin.mockResolvedValue({
      _id: 'synthetic-partner-id',
      full_name: 'Synthetic Partner',
      email_normalized: 'partner@example.test',
      role: 'partner',
      status: 'approved',
      password_hash: partnerHash,
    });
    const response = await handleLogin(request({ email: 'partner@example.test', password: PASSWORD, role: 'partner' }));
    expect(response.status).toBe(200);
    expect((await response.json()).role).toBe('partner');
    expect(createUserSession).toHaveBeenCalledWith(expect.any(Object), expect.objectContaining({ role: 'partner' }), SECRET);
  });

  test('supports a database-provisioned active admin without opening public registration', async () => {
    getAdminConfig.mockImplementation(() => { throw new Error('legacy admin not configured'); });
    findUserForLogin.mockResolvedValue({
      _id: 'synthetic-admin-id',
      full_name: 'Synthetic Administrator',
      email_normalized: 'db-admin@example.test',
      role: 'admin',
      status: 'active',
      password_hash: adminHash,
    });
    const response = await handleLogin(request({ email: 'db-admin@example.test', password: PASSWORD, role: 'admin' }));
    expect(response.status).toBe(200);
    expect((await response.json()).role).toBe('admin');
    expect(findUserForLogin).toHaveBeenCalledWith(expect.any(Object), 'db-admin@example.test', 'admin');
    expect(createUserSession).toHaveBeenCalledWith(expect.any(Object), expect.objectContaining({ role: 'admin', status: 'active' }), SECRET);
  });

  test('rotates a pre-existing session on successful sign-in', async () => {
    findUserForLogin.mockResolvedValue(clientAccount('approved'));
    getAdminTokenFromRequest.mockReturnValue('old-synthetic-session-token');
    const db = { collection: jest.fn() };
    getDb.mockResolvedValue(db);
    const response = await handleLogin(request({ email: 'client@example.test', password: PASSWORD, role: 'client' }));
    expect(response.status).toBe(200);
    expect(revokeAuthSession).toHaveBeenCalledWith(db, 'old-synthetic-session-token', SECRET);
  });
});

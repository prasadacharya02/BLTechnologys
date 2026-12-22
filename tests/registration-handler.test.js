/** @jest-environment node */

jest.mock('../lib/mongodb', () => ({ getDb: jest.fn() }));
jest.mock('../lib/contact-rate-limit', () => ({ getClientAddress: jest.fn(() => '203.0.113.88') }));
jest.mock('../lib/admin-auth', () => ({
  checkRegistrationRateLimit: jest.fn(),
  getAuthSecret: jest.fn(),
}));
jest.mock('../lib/users', () => ({
  PUBLIC_REGISTRATION_ROLES: ['client', 'partner'],
  createPendingAccount: jest.fn(),
  validateRegistrationPayload: jest.fn(),
}));

import { handleRegistration } from '../lib/registration-handler';
import { getDb } from '../lib/mongodb';
import { checkRegistrationRateLimit, getAuthSecret } from '../lib/admin-auth';
import { createPendingAccount, validateRegistrationPayload } from '../lib/users';

const payload = {
  fullName: 'Synthetic Client',
  email: 'client@example.test',
  password: 'Synthetic-role-password-2026',
  confirmPassword: 'Synthetic-role-password-2026',
};
const normalized = { fullName: payload.fullName, email: payload.email, password: payload.password };

function request(body = payload, headers = {}) {
  return new Request('http://localhost:3001/api/auth/register/client', {
    method: 'POST',
    headers: { origin: 'http://localhost:3001', 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  getAuthSecret.mockReturnValue('synthetic-auth-secret-for-test-only-0123456789');
  checkRegistrationRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 900 });
  getDb.mockResolvedValue({ collection: jest.fn() });
  validateRegistrationPayload.mockReturnValue({ ok: true, value: normalized });
  createPendingAccount.mockResolvedValue({ ok: true, account: { id: 'synthetic-id' } });
});

describe('shared client and partner registration handler', () => {
  test('creates a pending registration with an explicit confirmation check and no session response', async () => {
    const response = await handleRegistration(request(), 'client');
    const body = await response.json();
    expect(response.status).toBe(201);
    expect(body).toEqual({
      ok: true,
      message: 'Registration submitted. Sign-in will be available after administrator approval.',
    });
    expect(createPendingAccount).toHaveBeenCalledWith(expect.any(Object), 'client', {
      ...normalized,
      confirmPassword: normalized.password,
    });
    expect(body).not.toHaveProperty('session');
  });

  test('rejects invalid payloads and cross-origin requests before touching MongoDB', async () => {
    validateRegistrationPayload.mockReturnValueOnce({ ok: false, error: 'Passwords do not match.' });
    const invalid = await handleRegistration(request(), 'partner');
    const crossOrigin = await handleRegistration(request(payload, { origin: 'https://attacker.example' }), 'client');
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).error).toBe('Passwords do not match.');
    expect(crossOrigin.status).toBe(403);
    expect(getDb).not.toHaveBeenCalled();
  });

  test('does not allow public administrator registration', async () => {
    const response = await handleRegistration(request(), 'admin');
    expect(response.status).toBe(404);
    expect(getDb).not.toHaveBeenCalled();
    expect(createPendingAccount).not.toHaveBeenCalled();
  });

  test('returns a non-enumerating duplicate error', async () => {
    createPendingAccount.mockResolvedValue({ ok: false, status: 409, error: 'An account with this email already exists.' });
    const response = await handleRegistration(request(), 'partner');
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: 'An account with this email already exists.' });
  });

  test('rate limits repeated registration attempts', async () => {
    checkRegistrationRateLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 41 });
    const response = await handleRegistration(request(), 'client');
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('41');
    expect(createPendingAccount).not.toHaveBeenCalled();
  });
});

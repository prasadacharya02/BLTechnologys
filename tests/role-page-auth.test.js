/** @jest-environment node */

jest.mock('next/headers', () => ({ cookies: jest.fn() }));
jest.mock('next/navigation', () => ({ redirect: jest.fn((path) => { throw new Error(`REDIRECT:${path}`); }) }));
jest.mock('../lib/admin-auth', () => ({
  AUTH_ROLES: ['admin', 'client', 'partner'],
  getAdminCookieName: jest.fn(() => 'bltech_admin_session'),
  getAuthSessionFromToken: jest.fn(),
}));

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuthSessionFromToken } from '../lib/admin-auth';
import { requireRolePage } from '../lib/role-page-auth';
import { requireAdminPage } from '../lib/admin-page-auth';

function cookieStore(token = 'synthetic-session-token') {
  cookies.mockResolvedValue({ get: jest.fn(() => token ? { value: token } : undefined) });
}

beforeEach(() => {
  jest.clearAllMocks();
  cookieStore();
});

test('allows an approved session only on its own role page', async () => {
  const session = { role: 'client', status: 'approved', email: 'client@example.test', fullName: 'Synthetic Client' };
  getAuthSessionFromToken.mockResolvedValue(session);
  await expect(requireRolePage('client')).resolves.toEqual({ unavailable: false, session });
  expect(redirect).not.toHaveBeenCalled();
});

test('redirects unauthenticated and expired sessions to the unified Account route', async () => {
  getAuthSessionFromToken.mockResolvedValue(null);
  await expect(requireRolePage('client')).rejects.toThrow('REDIRECT:/account?tab=signin&role=client');
  expect(redirect).toHaveBeenCalledWith('/account?tab=signin&role=client');
});

test('preserves only a validated Client service identifier through the Account redirect', async () => {
  getAuthSessionFromToken.mockResolvedValue(null);
  await expect(requireRolePage('client', { serviceId: 'cctv-surveillance' })).rejects.toThrow(
    'REDIRECT:/account?tab=signin&role=client&service=cctv-surveillance'
  );
  expect(redirect).toHaveBeenCalledWith('/account?tab=signin&role=client&service=cctv-surveillance');

  jest.clearAllMocks();
  cookieStore();
  getAuthSessionFromToken.mockResolvedValue(null);
  await expect(requireRolePage('client', { serviceId: 'https://evil.example' })).rejects.toThrow(
    'REDIRECT:/account?tab=signin&role=client'
  );
});

test('redirects cross-role visitors to their own dashboard instead of rendering another role page', async () => {
  getAuthSessionFromToken.mockResolvedValue({ role: 'partner', status: 'approved' });
  await expect(requireRolePage('client')).rejects.toThrow('REDIRECT:/partner/dashboard');
  expect(redirect).toHaveBeenCalledWith('/partner/dashboard');
});

test('fails closed when session verification is unavailable', async () => {
  getAuthSessionFromToken.mockRejectedValue(new Error('private database details'));
  await expect(requireRolePage('partner')).resolves.toEqual({ unavailable: true, session: null });
});

test('rejects client sessions from all administrator pages', async () => {
  getAuthSessionFromToken.mockResolvedValue({ role: 'client', status: 'approved' });
  await expect(requireAdminPage()).rejects.toThrow('REDIRECT:/client/dashboard');
  expect(redirect).toHaveBeenCalledWith('/client/dashboard');
});

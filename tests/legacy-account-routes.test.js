/** @jest-environment node */

jest.mock('next/navigation', () => ({
  redirect: jest.fn((path) => { throw new Error(`REDIRECT:${path}`); }),
}));

import { redirect } from 'next/navigation';
import LegacyLoginPage from '../app/login/page';
import LegacyRegistrationPage from '../app/register/page';
import LegacyClientRegistrationPage from '../app/register/client/page';
import LegacyPartnerRegistrationPage from '../app/register/partner/page';
import LegacyAdminLoginPage from '../app/admin/login/page';

beforeEach(() => jest.clearAllMocks());

test('keeps legacy sign-in paths as safe redirects into Account', async () => {
  await expect(LegacyLoginPage({ searchParams: Promise.resolve({ role: 'admin', service: 'cctv-surveillance' }) }))
    .rejects.toThrow('REDIRECT:/account?tab=signin&role=admin');
  expect(redirect).toHaveBeenCalledWith('/account?tab=signin&role=admin');

  expect(() => LegacyAdminLoginPage()).toThrow('REDIRECT:/account?tab=signin&role=admin');
});

test('keeps legacy registration paths and preserves only valid Client service context', async () => {
  await expect(LegacyRegistrationPage({ searchParams: Promise.resolve({ service: 'cctv-surveillance' }) }))
    .rejects.toThrow('REDIRECT:/account?tab=register&role=client&service=cctv-surveillance');
  await expect(LegacyClientRegistrationPage({ searchParams: Promise.resolve({ service: 'external' }) }))
    .rejects.toThrow('REDIRECT:/account?tab=register&role=client');
  expect(() => LegacyPartnerRegistrationPage()).toThrow('REDIRECT:/account?tab=register&role=partner');
});

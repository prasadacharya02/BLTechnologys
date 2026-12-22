import { redirect } from 'next/navigation';
import { buildAccountPath, normalizeAccountRole, normalizeServiceId } from '../../lib/account-routes';

export const metadata = {
  title: 'Sign in',
  description: 'Secure sign-in for BL Technologys administrators, clients and partners.',
  robots: { index: false, follow: false },
};

export default async function LegacyLoginPage({ searchParams }) {
  const params = await searchParams;
  const role = normalizeAccountRole(typeof params?.role === 'string' ? params.role : 'client');
  redirect(buildAccountPath({
    tab: 'signin',
    role,
    serviceId: role === 'client' ? normalizeServiceId(params?.service) : '',
    logoutUnconfirmed: params?.logout === 'unconfirmed',
  }));
}

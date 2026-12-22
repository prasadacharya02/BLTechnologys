import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AccountPageClient from '../../components/AccountPageClient';
import { getAdminCookieName, getAuthSessionFromToken } from '../../lib/admin-auth';
import {
  getServiceRequestPath,
  normalizeAccountRole,
  normalizeAccountTab,
  normalizeServiceId,
} from '../../lib/account-routes';
import { roleDashboardPath } from '../../lib/role-page-auth';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Account',
  description: 'Secure sign-in and Client or Partner account registration for BL Technologys.',
  robots: { index: false, follow: false },
};

export default async function AccountPage({ searchParams }) {
  const params = await searchParams;
  const role = normalizeAccountRole(typeof params?.role === 'string' ? params.role : 'client');
  const tab = normalizeAccountTab(typeof params?.tab === 'string' ? params.tab : 'signin');
  const requestedServiceId = normalizeServiceId(params?.service);
  const serviceId = role === 'client' ? requestedServiceId : '';
  const logoutUnconfirmed = params?.logout === 'unconfirmed';

  let session = null;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(getAdminCookieName())?.value;
    session = await getAuthSessionFromToken(token);
  } catch {
    // Keep the account form available; the auth API returns a fail-closed error
    // if its session store cannot be reached.
  }

  if (session) {
    redirect(session.role === 'client' && serviceId
      ? getServiceRequestPath(serviceId)
      : roleDashboardPath(session.role));
  }

  return (
    <AccountPageClient
      initialTab={tab}
      initialRole={role}
      serviceId={serviceId}
      logoutUnconfirmed={logoutUnconfirmed}
    />
  );
}

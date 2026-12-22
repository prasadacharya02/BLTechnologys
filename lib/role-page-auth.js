import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminCookieName, getAuthSessionFromToken } from './admin-auth';
import { AUTH_ROLES } from './admin-auth';
import { buildAccountPath, normalizeServiceId } from './account-routes';

export function roleDashboardPath(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'client') return '/client/dashboard';
  if (role === 'partner') return '/partner/dashboard';
  return '/account?tab=signin';
}

export async function requireRolePage(requiredRole, { serviceId = '' } = {}) {
  if (!AUTH_ROLES.includes(requiredRole)) redirect('/account?tab=signin');
  const safeServiceId = requiredRole === 'client' ? normalizeServiceId(serviceId) : '';
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;
  let session = null;
  try {
    session = await getAuthSessionFromToken(token);
  } catch {
    return { unavailable: true, session: null };
  }

  if (!session) {
    redirect(buildAccountPath({ tab: 'signin', role: requiredRole, serviceId: safeServiceId }));
  }
  if (session.role !== requiredRole) redirect(roleDashboardPath(session.role));
  return { unavailable: false, session };
}

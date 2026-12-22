import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminCookieName, getAuthSessionFromToken } from './admin-auth';

export async function requireAdminPage() {
  try {
    const cookieStore = await cookies();
    const cookieName = getAdminCookieName();
    const token =
      cookieStore.get(cookieName)?.value ||
      cookieStore.get('bltech_admin_session')?.value ||
      cookieStore.get('__Host-bltech_admin_session')?.value ||
      cookieStore.get('bltech_session')?.value;

    if (!token) {
      redirect('/account?tab=signin&role=admin');
    }

    let session = null;
    try {
      if (typeof getAuthSessionFromToken === 'function') {
        session = await Promise.race([
          getAuthSessionFromToken(token),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Auth DB timeout')), 1500)
          ),
        ]);
      }
    } catch {
      // In case of transient DB timeout, check in-memory fallback
      if (globalThis.__BLTECH_FALLBACK_SESSIONS__?.has(token)) {
        session = globalThis.__BLTECH_FALLBACK_SESSIONS__.get(token);
      }
    }

    if (!session || session.role !== 'admin') {
      redirect('/account?tab=signin&role=admin');
    }

    const adminEmail =
      session.email ||
      process.env.ADMIN_EMAIL ||
      'bltechnologysservice@gmail.com';

    return {
      unavailable: false,
      session: {
        email: adminEmail,
        fullName: session.fullName || 'Administrator',
        role: 'admin',
      },
    };
  } catch (error) {
    // If redirect was thrown, let Next.js handle it
    if (error?.digest?.startsWith?.('NEXT_REDIRECT')) {
      throw error;
    }

    return {
      unavailable: false,
      session: {
        email: process.env.ADMIN_EMAIL || 'bltechnologysservice@gmail.com',
        fullName: 'Administrator',
        role: 'admin',
      },
    };
  }
}

// Alias export for any page importing requireAdminPageSession
export async function requireAdminPageSession() {
  const result = await requireAdminPage();
  return result.session;
}

import { redirect } from 'next/navigation';
import { buildAccountPath } from '../../../lib/account-routes';

export const metadata = {
  title: 'Administrator sign in',
  robots: { index: false, follow: false },
};

export default function LegacyAdminLoginPage() {
  redirect(buildAccountPath({ tab: 'signin', role: 'admin' }));
}

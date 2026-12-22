import { redirect } from 'next/navigation';
import { buildAccountPath } from '../../../lib/account-routes';

export const metadata = {
  title: 'Request partner access',
  description: 'Request a BL Technologys partner account.',
  robots: { index: false, follow: false },
};

export default function LegacyPartnerRegistrationPage() {
  redirect(buildAccountPath({ tab: 'register', role: 'partner' }));
}

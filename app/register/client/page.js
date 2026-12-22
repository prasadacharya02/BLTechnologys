import { redirect } from 'next/navigation';
import { buildAccountPath, normalizeServiceId } from '../../../lib/account-routes';

export const metadata = {
  title: 'Request client access',
  description: 'Request a BL Technologys client account.',
  robots: { index: false, follow: false },
};

export default async function LegacyClientRegistrationPage({ searchParams }) {
  const params = await searchParams;
  redirect(buildAccountPath({ tab: 'register', role: 'client', serviceId: normalizeServiceId(params?.service) }));
}

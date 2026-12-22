import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ClientLoginPage({ searchParams }) {
  const params = await searchParams;
  const redirectTarget = params?.redirect || '/client/dashboard';

  redirect(`/account?tab=signin&redirect=${encodeURIComponent(redirectTarget)}`);
}

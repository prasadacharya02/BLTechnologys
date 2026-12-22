import AdminShell from '../../../components/admin/AdminShell';
import AdminUnavailable from '../../../components/admin/AdminUnavailable';
import AdminRegistrationsManager from '../../../components/admin/AdminRegistrationsManager';
import { requireAdminPage } from '../../../lib/admin-page-auth';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Registration approvals',
  robots: { index: false, follow: false },
};

export default async function AdminRegistrationsPage() {
  const access = await requireAdminPage();
  if (access.unavailable) return <AdminUnavailable />;

  return (
    <AdminShell
      title="Registration approvals"
      subtitle="Review client and partner account requests."
      session={{ email: access.session.email, fullName: access.session.fullName || '' }}
    >
      <AdminRegistrationsManager />
    </AdminShell>
  );
}

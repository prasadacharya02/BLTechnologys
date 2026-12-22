import AdminShell from '../../../components/admin/AdminShell';
import AdminEnquiriesManager from '../../../components/admin/AdminEnquiriesManager';
import AdminUnavailable from '../../../components/admin/AdminUnavailable';
import { requireAdminPage } from '../../../lib/admin-page-auth';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Enquiries',
  robots: { index: false, follow: false },
};

export default async function AdminEnquiriesPage() {
  const access = await requireAdminPage();
  if (access.unavailable) return <AdminUnavailable />;

  return (
    <AdminShell
      title="Enquiries"
      subtitle="Search, filter and review website enquiries."
      session={{ email: access.session.email, fullName: access.session.fullName || '' }}
    >
      <AdminEnquiriesManager />
    </AdminShell>
  );
}

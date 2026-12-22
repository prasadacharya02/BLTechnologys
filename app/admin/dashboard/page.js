import AdminShell from '../../../components/admin/AdminShell';
import AdminOverview from '../../../components/admin/AdminOverview';
import AdminUnavailable from '../../../components/admin/AdminUnavailable';
import { requireAdminPage } from '../../../lib/admin-page-auth';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Admin dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const access = await requireAdminPage();
  if (access.unavailable) return <AdminUnavailable />;

  return (
    <AdminShell
      title="Overview"
      subtitle="A clear view of the enquiries received through the website."
      session={{ email: access.session.email, fullName: access.session.fullName || '' }}
    >
      <AdminOverview />
    </AdminShell>
  );
}

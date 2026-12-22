import AdminShell from '../../components/admin/AdminShell';
import AdminOverview from '../../components/admin/AdminOverview';
import AdminUnavailable from '../../components/admin/AdminUnavailable';
import AdminConsole from '../../components/admin/AdminConsole';
import { requireAdminPage } from '../../lib/admin-page-auth';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Admin dashboard | BL Technologys',
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const access = await requireAdminPage();
  if (access.unavailable) return <AdminUnavailable />;

  return (
    <AdminShell
      title="Management Console"
      subtitle="Task Dispatch, Staff Recruitment &amp; KYC, and Dynamic Website CMS."
      session={{ email: access.session?.email || 'admin@bltech.in', fullName: access.session?.fullName || 'Administrator' }}
    >
      <div className="d-flex flex-column gap-4">
        {/* New Task Dispatch, HR KYC & Dynamic CMS Console */}
        <AdminConsole />

        {/* Existing Website Overview Component */}
        <AdminOverview />
      </div>
    </AdminShell>
  );
}

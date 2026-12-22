
import AdminShell from '../../../components/admin/AdminShell';
import AdminReviews from '../../../components/admin/AdminReviews';
import AdminUnavailable from '../../../components/admin/AdminUnavailable';
import { requireAdminPage } from '../../../lib/admin-page-auth';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Client reviews',
  robots: { index: false, follow: false },
};

export default async function AdminReviewsPage() {
  const access = await requireAdminPage();

  if (access.unavailable) return <AdminUnavailable />;

  return (
    <AdminShell
      title="Reviews"
      subtitle="Manage client feedback and approve reviews for the website."
      session={{
        email: access.session.email,
        fullName: access.session.fullName || '',
      }}
    >
      <AdminReviews />
    </AdminShell>
  );
}

import { notFound } from 'next/navigation';
import AdminShell from '../../../../components/admin/AdminShell';
import AdminEnquiryDetail from '../../../../components/admin/AdminEnquiryDetail';
import AdminUnavailable from '../../../../components/admin/AdminUnavailable';
import { requireAdminPage } from '../../../../lib/admin-page-auth';
import { ADMIN_ENQUIRY_ID_PATTERN } from '../../../../lib/admin-enquiries';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Enquiry details',
  robots: { index: false, follow: false },
};

export default async function AdminEnquiryDetailPage({ params }) {
  const access = await requireAdminPage();
  if (access.unavailable) return <AdminUnavailable />;

  const { id } = await params;
  if (!ADMIN_ENQUIRY_ID_PATTERN.test(id || '')) notFound();

  return (
    <AdminShell
      title="Enquiry details"
      subtitle="Review the information submitted through the website."
      session={{ email: access.session.email, fullName: access.session.fullName || '' }}
    >
      <AdminEnquiryDetail id={id} />
    </AdminShell>
  );
}

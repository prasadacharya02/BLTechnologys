import PortalShell from '../../../components/PortalShell';
import PortalUnavailable from '../../../components/PortalUnavailable';
import ClientEnquiries from '../../../components/client/ClientEnquiries';
import { requireRolePage } from '../../../lib/role-page-auth';
import ClientReviews from '../../../components/client/ClientReviews';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Client dashboard',
  robots: { index: false, follow: false },
};

export default async function ClientDashboardPage() {
  const access = await requireRolePage('client');
  if (access.unavailable) return <PortalUnavailable />;
  const profile = { email: access.session.email, fullName: access.session.fullName || '' };

  return (
    <PortalShell role="client" session={profile}>
      <h1>Client dashboard</h1>
      <p className="portal-subtitle">Your BL Technologys account and service enquiry status.</p>
      <section className="portal-profile-card" aria-labelledby="client-profile-title">
        <h2 id="client-profile-title">Profile</h2>
        <dl className="portal-profile-grid">
          <div><dt>Name</dt><dd>{profile.fullName || 'Not provided'}</dd></div>
          <div><dt>Email</dt><dd>{profile.email}</dd></div>
          <div><dt>Account type</dt><dd>Client</dd></div>
          <div><dt>Status</dt><dd><span className="portal-status">Approved</span></dd></div>
        </dl>
      </section>
      <ClientEnquiries />
      <ClientReviews />
    </PortalShell>
  );
}

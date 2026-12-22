import PortalShell from '../../../../components/PortalShell';
import PortalUnavailable from '../../../../components/PortalUnavailable';
import ClientEnquiries from '../../../../components/client/ClientEnquiries';
import { normalizeServiceId } from '../../../../lib/account-routes';
import { requireRolePage } from '../../../../lib/role-page-auth';
import { getServiceById, getBrandsForService } from '../../../../data/siteData';
import { CheckCircle2, ShieldCheck, Tag } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Request a Service | BL Technologys Client Desk',
  robots: { index: false, follow: false },
};

export default async function NewClientEnquiryPage({ searchParams }) {
  const params = await searchParams;
  const rawService = params?.service || '';
  const serviceId = normalizeServiceId(rawService) || rawService;

  const access = await requireRolePage('client', { serviceId });
  if (access.unavailable) return <PortalUnavailable />;

  const profile = {
    email: access.session?.email || '',
    fullName: access.session?.fullName || ''
  };

  const selectedService = getServiceById(serviceId);
  const brands = serviceId ? getBrandsForService(serviceId) : [];

  return (
    <PortalShell role="client" session={profile}>
      <div className="mb-4">
        <h1 className="fw-bold mb-1" style={{ color: '#0f172a' }}>Request a Service</h1>
        <p className="portal-subtitle text-muted mb-0">
          Submit your requirements to our engineering team. We support all leading brands across India with dedicated on-site assistance.
        </p>
      </div>

      {selectedService ? (
        <section
          className="mb-4 p-4 border rounded-3 bg-white shadow-sm"
          style={{ borderColor: '#e2e8f0', borderLeft: '5px solid #16a34a' }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 fw-bold">
                Selected Service
              </span>
              <h2 className="h5 fw-bold m-0 text-dark">{selectedService.title}</h2>
            </div>
          </div>

          <p className="text-muted mb-3" style={{ fontSize: '0.92rem' }}>
            {selectedService.description}
          </p>

          {brands.length > 0 ? (
            <div className="pt-3 border-top">
              <h3 className="h6 fw-bold text-uppercase text-secondary mb-3 d-flex align-items-center gap-2" style={{ letterSpacing: '0.5px' }}>
                <ShieldCheck size={16} className="text-success" />
                Available Brands & Equipment We Service & Install in India
              </h3>

              <div className="row g-3">
                {brands.map((brand, idx) => (
                  <div key={idx} className="col-12 col-md-6 col-lg-4">
                    <div
                      className="p-3 border rounded-2 h-100 bg-light-subtle d-flex flex-column"
                      style={{ fontSize: '0.85rem' }}
                    >
                      <div className="d-flex align-items-center justify-content-between mb-1">
                        <strong className="text-dark fw-bold">{brand.name}</strong>
                        {brand.badge ? (
                          <span className="badge bg-light text-dark border px-2 py-0.5" style={{ fontSize: '0.7rem' }}>
                            {brand.badge}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-muted mb-0 flex-grow-1" style={{ lineHeight: '1.4' }}>
                        {brand.description}
                      </p>
                      {brand.origin ? (
                        <div className="mt-2 pt-1 border-top text-end" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          <Tag size={12} className="me-1 inline-block" />
                          <span>{brand.origin}</span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="bg-white border rounded-3 p-4 shadow-sm">
        <ClientEnquiries initialServiceId={serviceId} showForm />
      </div>
    </PortalShell>
  );
}

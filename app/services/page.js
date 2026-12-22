'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, X, ArrowRight, Video, Fingerprint, Cast, Bell, PhoneCall, Flame, Network, ShieldCheck, Laptop, BatteryCharging, Printer, Navigation } from 'lucide-react';

// Connects directly to your files in public/images/services/
const SERVICES_CATALOG = [
  {
    id: 'cctv',
    title: 'CCTV',
    slug: 'CCTV Surveillance System',
    images: [
      '/images/services/cctv-surveillance.png',
      '/images/services/cctv-surveillance-system.png',
      '/images/services/cctv.png',
      'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80'
    ],
    icon: Video
  },
  {
    id: 'biometric-attendance',
    title: 'Biometric Time Attendance',
    slug: 'Biometric & Time Attendance Setup',
    images: [
      '/images/services/biometric-system.png',
      '/images/services/biometric-systems.png',
      '/images/services/biometric-attendance.png',
      '/images/services/face-dete.png',
      'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=600&q=80'
    ],
    icon: Fingerprint
  },
  {
    id: 'projectors',
    title: 'Projectors',
    slug: 'Interactive Smart Projector Installation',
    images: [
      '/images/services/projector-installation.png',
      '/images/services/projector-install.png',
      '/images/services/projector.png',
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80'
    ],
    icon: Cast
  },
  {
    id: 'burglar-alarm',
    title: 'Burglar Alarm System',
    slug: 'Burglar Alarm & Perimeter Security',
    images: [
      '/images/services/burglar-alarm.png',
      '/images/services/burglar-alarm-system.png',
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=600&q=80'
    ],
    icon: Bell
  },
  {
    id: 'intercom-epabx',
    title: 'Intercom / EPABX System',
    slug: 'Intercom & EPABX Telecom Setup',
    images: [
      '/images/services/epbax-intercom.png',
      '/images/services/epbax-intercom-system.png',
      '/images/services/intercom.png',
      'https://images.unsplash.com/photo-1596524430615-b46475ddff6e?auto=format&fit=crop&w=600&q=80'
    ],
    icon: PhoneCall
  },
  {
    id: 'access-control',
    title: 'Access Control Systems',
    slug: 'Biometric Access Control & EM Locks',
    images: [
      '/images/services/access-cont.png',
      '/images/services/sec-sys.png',
      '/images/services/access-control.png',
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80'
    ],
    icon: ShieldCheck
  },
  {
    id: 'networking-solutions',
    title: 'Networking Solutions',
    slug: 'Structured Network Cabling & Server Rack Setup',
    images: [
      '/images/services/networking-solutions.png',
      '/images/services/networking-solu.png',
      '/images/services/servers.png',
      'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80'
    ],
    icon: Network
  },
  {
    id: 'fire-alarm-safety',
    title: 'Fire Alarm & Safety',
    slug: 'Fire Alarm & Smoke Detection System',
    images: [
      '/images/services/fire-suppression.png',
      '/images/services/smoke-dete.png',
      '/images/services/fire-suppression-system.png',
      'https://images.unsplash.com/photo-1583345237708-add35a664d77?auto=format&fit=crop&w=600&q=80'
    ],
    icon: Flame
  },
  {
    id: 'gps-tracking',
    title: 'GPS Tracking Solutions',
    slug: 'Fleet & Asset GPS Tracking',
    images: [
      '/images/services/gps-tracking.png',
      'https://images.unsplash.com/photo-1524813686514-a57563d77d4e?auto=format&fit=crop&w=600&q=80'
    ],
    icon: Navigation
  },
  {
    id: 'computer-laptop-repairs',
    title: 'Laptop & Desktop Service',
    slug: 'Chip-Level Motherboard & Laptop Service',
    images: [
      '/images/services/laptop.png',
      '/images/services/computer-sales.png',
      '/images/services/motherb.png'
    ],
    icon: Laptop
  },
  {
    id: 'ups-invert',
    title: 'UPS & Inverter Power Backup',
    slug: 'Industrial UPS & Power Solutions',
    images: [
      '/images/services/ups-invert.png'
    ],
    icon: BatteryCharging
  },
  {
    id: 'printer-copier',
    title: 'Printers & Toner Care',
    slug: 'Commercial Printer Repair & Toner Refill',
    images: [
      '/images/services/printer.png',
      '/images/services/toner-refill.png'
    ],
    icon: Printer
  }
];

// Resilient Image Component: cycles candidate filenames until it finds the matching image
function SmartServiceImage({ images, title, fallbackIcon: FallbackIcon }) {
  const [index, setIndex] = useState(0);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (index + 1 < images.length) {
      setIndex(index + 1);
    } else {
      setHasError(true);
    }
  };

  if (hasError) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#0d5c3b' }}>
        <FallbackIcon style={{ width: '56px', height: '56px', strokeWidth: 1.5 }} />
      </div>
    );
  }

  return (
    <img
      src={images[index]}
      alt={title}
      onError={handleError}
      style={{
        maxHeight: '160px',
        maxWidth: '92%',
        objectFit: 'contain',
        margin: 'auto',
        display: 'block'
      }}
    />
  );
}

function ServicesCatalogContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  const filteredServices = useMemo(() => {
    if (!searchQuery.trim()) return SERVICES_CATALOG;
    const term = searchQuery.toLowerCase().trim();
    return SERVICES_CATALOG.filter((item) =>
      item.title.toLowerCase().includes(term) || item.slug.toLowerCase().includes(term)
    );
  }, [searchQuery]);

  return (
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', padding: '48px 24px 80px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>

        {/* Header matching your screenshot */}
        <div style={{ marginBottom: '36px', textAlign: 'left' }}>
          <p style={{ color: '#0d5c3b', fontSize: '13px', fontWeight: '800', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 6px' }}>
            WHAT WE DO
          </p>
          <h1 style={{ color: '#0f172a', fontSize: '36px', fontWeight: '900', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
            Our Services
          </h1>
          <p style={{ color: '#475569', fontSize: '15px', margin: 0 }}>
            A selection of services listed by BL Technologys.
          </p>

          {/* Active Search Filter Badge */}
          {searchQuery && (
            <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>
                Filtered by: <strong style={{ color: '#0f172a' }}>&quot;{searchQuery}&quot;</strong>
              </span>
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  color: '#dc2626',
                  backgroundColor: '#fef2f2',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  border: '1px solid #fecaca',
                  cursor: 'pointer'
                }}
              >
                <X style={{ width: '12px', height: '12px' }} /> Clear filter
              </button>
            </div>
          )}
        </div>

        {/* 4-Column Grid matching screenshot layout */}
        {filteredServices.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '24px'
            }}
          >
            {filteredServices.map((service) => (
              <div
                key={service.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '340px'
                }}
              >
                {/* Image Container with White Background */}
                <div
                  style={{
                    height: '180px',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    overflow: 'hidden'
                  }}
                >
                  <SmartServiceImage
                    images={service.images}
                    title={service.title}
                    fallbackIcon={service.icon}
                  />
                </div>

                {/* Centered Service Name */}
                <div style={{ margin: '16px 0', textAlign: 'center' }}>
                  <h3
                    style={{
                      fontSize: '17px',
                      fontWeight: '700',
                      color: '#0f172a',
                      lineHeight: '1.3',
                      margin: 0
                    }}
                  >
                    {service.title}
                  </h3>
                </div>

                {/* Dark Green Action Button */}
                <div>
                  <Link
                    href={`/service-request?service=${encodeURIComponent(service.slug)}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      backgroundColor: '#0d5c3b',
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: '600',
                      textDecoration: 'none',
                      boxShadow: '0 1px 2px rgba(13, 92, 59, 0.2)',
                      boxSizing: 'border-box'
                    }}
                  >
                    <span>Request This Service</span>
                    <ArrowRight style={{ width: '16px', height: '16px' }} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              backgroundColor: '#f8fafc',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              maxWidth: '450px',
              margin: '40px auto 0'
            }}
          >
            <Search style={{ width: '32px', height: '32px', color: '#94a3b8', margin: '0 auto 8px' }} />
            <p style={{ fontSize: '15px', fontWeight: '600', color: '#334155', margin: '0 0 12px' }}>
              No services found matching &quot;{searchQuery}&quot;
            </p>
            <button
              onClick={() => setSearchQuery('')}
              style={{
                padding: '8px 16px',
                backgroundColor: '#0d5c3b',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: '600',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Show All Services
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid #0d5c3b', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        </div>
      }
    >
      <ServicesCatalogContent />
    </Suspense>
  );
}

// next-app/components/ServiceLocations.js
import React from 'react';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { LOCATIONS } from '../data/siteData';

export default function ServiceLocations() {
  return (
    <div className="row g-3 g-md-4 service-locations-grid">
      {LOCATIONS.map((loc) => {
        const hasLink = Boolean(loc.mapLink && loc.mapLink.trim() !== '');

        if (hasLink) {
          return (
            <div key={loc.id} className="col-12 col-md-4">
              <a
                href={loc.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="service-location-card d-flex align-items-center justify-content-between p-3 p-lg-4 rounded-3 text-decoration-none shadow-sm transition-all"
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  color: '#0f172a',
                  transition: 'all 0.2s ease-in-out',
                }}
              >
                <div className="d-flex align-items-center gap-2 gap-lg-3">
                  <span
                    className="location-icon-wrapper d-flex align-items-center justify-content-center rounded-circle"
                    style={{
                      width: '38px',
                      height: '38px',
                      background: 'rgba(16, 185, 129, 0.1)',
                      color: '#059669',
                    }}
                  >
                    <MapPin size={20} strokeWidth={2.2} />
                  </span>

                  <span className="location-name fw-bold" style={{ fontSize: '1.05rem' }}>
                    {loc.city}
                  </span>
                </div>

                <div
                  className="d-flex align-items-center gap-1 fw-semibold"
                  style={{ color: '#059669', fontSize: '0.9rem' }}
                >
                  <span>View Map</span>
                  <ArrowUpRight size={17} />
                </div>
              </a>
            </div>
          );
        }

        // Fallback card if Mangalore link is not yet pasted in siteData.js
        return (
          <div key={loc.id} className="col-12 col-md-4">
            <div
              className="service-location-card d-flex align-items-center justify-content-between p-3 p-lg-4 rounded-3 shadow-sm"
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                color: '#0f172a',
              }}
            >
              <div className="d-flex align-items-center gap-2 gap-lg-3">
                <span
                  className="location-icon-wrapper d-flex align-items-center justify-content-center rounded-circle"
                  style={{
                    width: '38px',
                    height: '38px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: '#059669',
                  }}
                >
                  <MapPin size={20} strokeWidth={2.2} />
                </span>

                <span className="location-name fw-bold" style={{ fontSize: '1.05rem' }}>
                  {loc.city}
                </span>
              </div>

              <div
                className="d-flex align-items-center gap-1 fw-semibold"
                style={{ color: '#94a3b8', fontSize: '0.85rem' }}
                title="Mangalore map link will be updated soon"
              >
                <span>Coming Soon</span>
                <ArrowUpRight size={16} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

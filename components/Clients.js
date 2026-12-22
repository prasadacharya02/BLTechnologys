// components/Clients.js
'use client';

import { useState } from 'react';
import { Building2, ShieldCheck } from 'lucide-react';
import { CLIENTS, PARTNERS } from '../data/siteData';

export default function Clients({ clients = CLIENTS, partners = PARTNERS, showPartners = true }) {
  const [imageErrors, setImageErrors] = useState({});

  const handleImageError = (id) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="clients-container">
      {clients && clients.length > 0 && (
        <ul className="client-grid" aria-label="Client logos">
          {clients.map((client, index) => {
            const key = client.id || `${client.name}-${index}`;
            const hasError = imageErrors[key];

            return (
              <li key={key} className="client-grid__item">
                {client.logo && !hasError ? (
                  <div className="client-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={client.logo}
                      alt={`${client.name} logo`}
                      loading="lazy"
                      decoding="async"
                      onError={() => handleImageError(key)}
                    />
                  </div>
                ) : (
                  <div className="client-card client-card--placeholder">
                    <Building2 size={22} className="text-emerald-600 mb-1" />
                    <span className="client-card__label font-bold text-slate-800 text-xs">
                      {client.name || 'Client logo'}
                    </span>
                    <span className="client-card__hint text-[10px] text-slate-400">Client</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {showPartners && partners && partners.length > 0 && (
        <div className="partners-section mt-5 pt-3">
          <div className="text-center mb-4">
            <p className="eyebrow text-emerald-600 font-semibold tracking-wider uppercase text-xs">
              Certified Brands
            </p>
            <h3 className="h4 text-slate-900 font-bold">Our Technology &amp; Brand Partners</h3>
            <p className="text-muted small text-slate-500 max-w-xl mx-auto">
              We partner with industry-leading manufacturers to deliver reliable hardware and certified installations.
            </p>
          </div>

          <ul className="client-grid partner-grid" aria-label="Partner logos">
            {partners.map((partner, index) => {
              const key = partner.id || `${partner.name}-${index}`;
              const hasError = imageErrors[key];

              return (
                <li key={key} className="client-grid__item">
                  {partner.logo && !hasError ? (
                    <div className="client-card partner-card">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={partner.logo}
                        alt={`${partner.name} logo`}
                        loading="lazy"
                        decoding="async"
                        onError={() => handleImageError(key)}
                      />
                    </div>
                  ) : (
                    <div className="client-card client-card--placeholder partner-card flex flex-col items-center justify-center p-3 text-center min-h-[90px]">
                      <ShieldCheck size={20} className="text-emerald-600 mb-1" />
                      <span className="client-card__label font-bold text-slate-900 text-xs leading-tight">
                        {partner.name}
                      </span>
                      <span className="client-card__hint text-[10px] text-slate-500 mt-0.5">
                        {partner.category || 'Authorized Partner'}
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

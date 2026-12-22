'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Camera,
  Cpu,
  Fingerprint,
  Flame,
  Laptop,
  Layers,
  Monitor,
  Network,
  ShieldCheck,
  Target,
  Wrench,
} from 'lucide-react';
import { SERVICES, serviceRequestPath } from '../data/siteData';

const ICON_FALLBACK_MAP = {
  Camera,
  Fingerprint,
  BadgeCheck,
  Network,
  Laptop,
  Monitor,
  Cpu,
  Layers,
  Target,
  ShieldCheck,
  BellRing,
  Flame,
  Wrench,
};

function ServiceCard({ service }) {
  const { id, title, description, icon, iconName, image, imageAlt, popular } = service;
  const [imageError, setImageError] = useState(false);

  // Resolve icon whether passed as component or string name
  const Icon = icon || (iconName && ICON_FALLBACK_MAP[iconName]) || ShieldCheck;

  return (
    <article id={id} className="service-card h-100 d-flex flex-column shadow-sm border rounded overflow-hidden bg-white">
      <div
        className="service-card__media position-relative bg-light d-flex align-items-center justify-content-center"
        style={{ minHeight: '180px', maxHeight: '180px', overflow: 'hidden' }}
      >
        {image && !imageError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={imageAlt || title}
            className="service-card__image w-100 h-100"
            style={{ objectFit: 'cover' }}
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="service-card__placeholder d-flex flex-column align-items-center justify-content-center p-3 text-center text-muted w-100 h-100">
            <Icon className="text-success mb-2" size={44} strokeWidth={1.5} />
            <span className="fw-bold text-dark" style={{ fontSize: '0.9rem' }}>
              BL Technologys
            </span>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              Sales & Service
            </span>
          </div>
        )}

        {popular ? (
          <span
            className="position-absolute top-0 end-0 m-2 badge bg-success text-white px-2 py-1 shadow-sm"
            style={{ fontSize: '0.75rem', fontWeight: 600, borderRadius: '4px', zIndex: 2 }}
          >
            Popular
          </span>
        ) : null}
      </div>

      <div className="service-card__body d-flex flex-column flex-grow-1 p-3">
        <div className="d-flex align-items-center gap-2 mb-2">
          <Icon size={20} className="text-success flex-shrink-0" />
          <h3 className="service-card__title m-0" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
            {title}
          </h3>
        </div>

        {description ? (
          <p className="service-card__text text-muted mb-3 flex-grow-1" style={{ fontSize: '0.88rem', lineHeight: '1.45' }}>
            {description}
          </p>
        ) : null}

        <div className="pt-2 mt-auto border-top">
          <Link
            className="btn btn-outline-success w-100 d-flex align-items-center justify-content-between py-2 px-3 fw-semibold"
            href={serviceRequestPath ? serviceRequestPath(id) : `/contact?service=${encodeURIComponent(id)}`}
            style={{ borderRadius: '6px', fontSize: '0.88rem' }}
          >
            <span>Request This Service</span>
            <ArrowRight size={16} />
            <span className="visually-hidden">: {title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function Services({ services = SERVICES, title, subtitle }) {
  return (
    <section className="services-section py-4">
      {title ? (
        <div className="text-center mb-4">
          <h2 className="fw-bold">{title}</h2>
          {subtitle ? <p className="text-muted">{subtitle}</p> : null}
        </div>
      ) : null}

      <div className="row g-4 service-grid">
        {services.map((service) => (
          <div key={service.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
            <ServiceCard service={service} />
          </div>
        ))}
      </div>
    </section>
  );
}

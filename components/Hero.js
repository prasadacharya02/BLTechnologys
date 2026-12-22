'use client';

import Link from 'next/link';
import HeroVisual from './HeroVisual';

export default function Hero() {
  const youtubeUrl = process.env.NEXT_PUBLIC_YOUTUBE_URL || 'https://youtube.com/@bltech';
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://instagram.com/bltech';
  const twitterUrl = process.env.NEXT_PUBLIC_TWITTER_URL || 'https://x.com/bltech';
  const facebookUrl = process.env.NEXT_PUBLIC_FACEBOOK_URL || 'https://facebook.com/bltech';

  return (
    <section className="hero">
      <div className="container hero__container">

        {/* Left Content Column */}
        <div className="hero__content">

          {/* 1. Pill Box Badge matching screenshot */}
          <div className="mb-3">
            <span
              className="hero__badge"
              style={{
                display: 'inline-block',
                padding: '6px 18px',
                borderRadius: '50px',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#e2e8f0',
                fontSize: '0.85rem',
                fontWeight: 500,
                letterSpacing: '0.2px',
                backdropFilter: 'blur(4px)',
              }}
            >
              Service Catalogue &middot; Bangalore, Mysore, Mangalore
            </span>
          </div>

          {/* 2. Main Title matching screenshot */}
          <h1 className="hero__title">
            Smarter Technology.<br />
            Stronger Security.<br />
            Greater Success.<br />
            That&apos;s the Power of<br />
            BL Technologys.
          </h1>

          {/* 3. Subheading right under BL Technologys */}
          <h2
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: '#86efac',
              marginTop: '1.25rem',
              marginBottom: '0.5rem',
              letterSpacing: '0.2px',
            }}
          >
            Built on Service
          </h2>

          {/* 4. Description */}
          <p className="hero__description" style={{ marginTop: '0.25rem' }}>
            CCTV, Biometric Time Attendance, Projectors, Web Development, Mobile App Development, and more.
          </p>

          {/* 5. Action Buttons */}
          <div className="hero__actions" style={{ marginTop: '1.75rem' }}>
            <Link href="/services" className="btn btn-primary hero__btn">
              Explore Services &rarr;
            </Link>
            <Link href="/contact" className="btn btn-outline hero__btn">
              Contact Us
            </Link>
          </div>

          {/* 6. Official Social Links Below Buttons */}
          <div
            className="d-flex align-items-center gap-3 mt-4 pt-1"
            style={{ color: 'rgba(255, 255, 255, 0.85)' }}
          >
            <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>
              Follow us:
            </span>

            {/* YouTube */}
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Official YouTube"
              className="d-inline-flex align-items-center justify-content-center rounded-circle text-white"
              style={{
                width: '32px',
                height: '32px',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'transform 0.2s, background-color 0.2s',
              }}
            >
              <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>

            {/* Instagram */}
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Official Instagram"
              className="d-inline-flex align-items-center justify-content-center rounded-circle text-white"
              style={{
                width: '32px',
                height: '32px',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'transform 0.2s, background-color 0.2s',
              }}
            >
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </a>

            {/* X / Twitter */}
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Official X (Twitter)"
              className="d-inline-flex align-items-center justify-content-center rounded-circle text-white"
              style={{
                width: '32px',
                height: '32px',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'transform 0.2s, background-color 0.2s',
              }}
            >
              <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>

            {/* Facebook */}
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Official Facebook"
              className="d-inline-flex align-items-center justify-content-center rounded-circle text-white"
              style={{
                width: '32px',
                height: '32px',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'transform 0.2s, background-color 0.2s',
              }}
            >
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036c-2.148 0-2.797 1.069-2.797 2.61v1.36h4.512l-.71 3.667h-3.802v7.98H9.101z" />
              </svg>
            </a>
          </div>

        </div>

        {/* Right Side City / Globe Network Visual */}
        <div className="hero__visual">
          <HeroVisual />
        </div>

      </div>
    </section>
  );
}

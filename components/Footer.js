// next-app/components/Footer.js
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';

import {
  COMPANY,
  EMAIL_HREF,
  LOCATIONS,
  NAV_LINKS,
  PHONE_LINKS,
  SOCIAL_LINKS,
  whatsappLink,
} from '../data/siteData';

import BackToTopButton from './BackToTopButton';
import BrandIdentity from './BrandIdentity';

// Verified Social Media Profiles using actual URLs from siteData
const socialProfiles = [
  { name: 'YouTube', url: SOCIAL_LINKS.youtube },
  { name: 'Instagram', url: SOCIAL_LINKS.instagram },
  { name: 'X', url: SOCIAL_LINKS.x },
];

// Social media SVG icons
function SocialIcon({ name }) {
  if (name === 'YouTube') {
    return (
      <svg
        viewBox="0 0 24 24"
        width="19"
        height="19"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    );
  }

  if (name === 'Instagram') {
    return (
      <svg
        viewBox="0 0 24 24"
        width="19"
        height="19"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    );
  }

  // X logo
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-5-7.1L5.7 22H2.5l7.3-8.4L1.9 2h6.5l4.5 6.6L18.9 2Zm-1.1 18h1.7L7.4 3.9H5.6L17.8 20Z" />
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  // State to toggle between Bangalore, Mysore, and Mangalore
  const [selectedBranch, setSelectedBranch] = useState(LOCATIONS[0]);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4 g-lg-5 footer-layout">

          {/* Company Information */}
          <div className="col-lg-4 col-md-6">
            <BrandIdentity className="brand-logo--light mb-3" />

            <p className="footer-text">{COMPANY.description}</p>

            <nav
              className="footer-quick-links"
              aria-label="Footer quick links"
            >
              {NAV_LINKS.map((link) => (
                <Link key={link.to} href={link.to}>
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Social Media Links */}
            <div className="footer-social">
              <h3 className="footer-social-heading">
                Follow Us
              </h3>

              <div className="footer-social-links">
                {socialProfiles.map((profile) => (
                  profile.url && profile.url.trim() !== '' ? (
                    <a
                      key={profile.name}
                      href={profile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`BL Technologys on ${profile.name}`}
                      title={profile.name}
                      className="footer-social-link"
                    >
                      <SocialIcon name={profile.name} />
                    </a>
                  ) : (
                    <span
                      key={profile.name}
                      className="footer-social-link"
                      title={`${profile.name} link coming soon`}
                      aria-label={`${profile.name} link coming soon`}
                    >
                      <SocialIcon name={profile.name} />
                    </span>
                  )
                ))}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="col-lg-4 col-md-6">
            <h2 className="footer-heading">Get in Touch</h2>

            <ul className="footer-contact">
              <li>
                <MapPin size={18} />

                <address className="footer-address">
                  {COMPANY.address.map((line) => (
                    <span key={line} className="d-block">
                      {line}
                    </span>
                  ))}
                </address>
              </li>

              <li>
                <Phone size={18} />

                <span>
                  {PHONE_LINKS.map(({ number, href }, index) => (
                    <span key={number}>
                      {index > 0 ? ', ' : ''}
                      <a href={href}>{number}</a>
                    </span>
                  ))}
                </span>
              </li>

              <li>
                <Mail size={18} />
                <a href={EMAIL_HREF}>{COMPANY.email}</a>
              </li>

              <li>
                <MessageCircle size={18} />

                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
          </div>

          {/* Google Maps with Bangalore, Mysore, and Mangalore Switcher */}
          <div className="col-lg-4">
            <h2 className="footer-heading">Find Us</h2>

            {/* City Selection Tabs */}
            <div
              className="d-flex gap-1 mb-2 p-1 rounded"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                width: 'fit-content',
              }}
            >
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedBranch(loc)}
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    background:
                      selectedBranch.id === loc.id
                        ? '#06b6d4'
                        : 'transparent',
                    color:
                      selectedBranch.id === loc.id
                        ? '#020617'
                        : '#94a3b8',
                  }}
                >
                  {loc.city}
                </button>
              ))}
            </div>

            {/* Selected Branch Address Subtitle */}
            <p
              className="mb-2"
              style={{
                fontSize: '0.78rem',
                color: '#cbd5e1',
                lineHeight: '1.4',
              }}
            >
              <strong>{selectedBranch.city} ({selectedBranch.badge}):</strong>{' '}
              {selectedBranch.address.join(', ')}
            </p>

            {/* Embedded Google Map Preview */}
            <div className="footer-map-frame">
              <iframe
                className="footer-map"
                title={`Google Maps for BL Technologys ${selectedBranch.city} Office`}
                src={selectedBranch.embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            {/* Direct Google Maps Action Button */}
            {selectedBranch.mapLink && selectedBranch.mapLink.trim() !== '' ? (
              <a
                href={selectedBranch.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-map-link mt-2"
              >
                Open {selectedBranch.city} in Google Maps
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ) : (
              <span
                className="footer-map-link mt-2"
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
                title="Mangalore Google Maps link will be updated soon"
              >
                Open {selectedBranch.city} in Google Maps (Link coming soon)
                <ArrowUpRight size={16} aria-hidden="true" />
              </span>
            )}
          </div>

        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
          <p className="mb-0">
            © {year} BL Technologys. All rights reserved | Designed and developed By Visionex
          </p>

          <BackToTopButton />
        </div>
      </div>
    </footer>
  );
}

// next-app/app/partner/page.js
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Handshake,
  ShieldCheck,
  TrendingUp,
  Award,
  CheckCircle2,
  Send,
  Phone,
  Mail,
  MapPin,
  Sparkles
} from 'lucide-react';
import { COMPANY, PHONE_LINKS } from '../../data/siteData';

const PARTNER_BENEFITS = [
  {
    icon: TrendingUp,
    title: 'Attractive Profit Margins',
    description: 'Competitive wholesale pricing and commission structures on security hardware, AMC contracts, and software licenses.',
  },
  {
    icon: ShieldCheck,
    title: 'Certified OEM Hardware',
    description: 'Direct procurement access to leading security brands (Hikvision, CP PLUS, Dahua, eSSL, Epson, etc.) with valid warranties.',
  },
  {
    icon: Award,
    title: 'Priority Technical Support',
    description: 'Dedicated Level-2 and Level-3 technical dispatch engineers for complex deployments, AMC handoffs, and chip-level repairs.',
  },
  {
    icon: Sparkles,
    title: 'Co-Branding & Lead Sharing',
    description: 'Qualified localized enterprise leads for CCTV installations, biometric setups, and web application contracts in your district.',
  },
];

const PARTNERSHIP_TIERS = [
  {
    tier: 'Channel Partner / Reseller',
    target: 'System Integrators, IT Dealers, & Hardware Vendors',
    badge: 'Silver Tier',
    features: [
      'Tiered wholesale pricing discounts (Up to 15-20%)',
      'Original manufacturer warranties & fast dispatch',
      'Field installation support on request',
      'Dedicated partner relationship manager',
    ],
  },
  {
    tier: 'Service & AMC Partner',
    target: 'Technicians, Electrical Contractors & AV Specialists',
    badge: 'Gold Tier',
    features: [
      'Regional AMC sub-contract allocations',
      'Spare parts supply at subsidized rates',
      'Free technical training certifications',
      'Rapid chip-level repair lab access',
    ],
  },
  {
    tier: 'Technology & Enterprise Partner',
    target: 'Software Houses, Builders & Facility Managers',
    badge: 'Platinum Tier',
    features: [
      'End-to-end IT & physical security design',
      'Custom API & biometric attendance integration',
      'Project management from blueprint to sign-off',
      'Multi-year SLA contracts & rebate incentives',
    ],
  },
];

export default function PartnerPage() {
  const [formData, setFormData] = useState({
    businessName: '',
    contactPerson: '',
    email: '',
    phone: '',
    gstNumber: '',
    city: 'Bangalore',
    partnerType: 'Channel Partner / Reseller',
    yearsInBusiness: '1-3 years',
    message: '',
  });

  const [status, setStatus] = useState({ state: 'idle', message: '', partnerId: '' });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSelectTier = (tierName) => {
    setFormData((prev) => ({ ...prev, partnerType: tierName }));
    const formElement = document.getElementById('partner-form');
    if (formElement) formElement.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'submitting', message: 'Submitting your partner application...', partnerId: '' });

    try {
      const response = await fetch('/api/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit application.');
      }

      setStatus({
        state: 'success',
        message: 'Application received! Our partner onboarding team will contact you within 24 hours.',
        partnerId: data.partnerId || '',
      });

      setFormData({
        businessName: '',
        contactPerson: '',
        email: '',
        phone: '',
        gstNumber: '',
        city: 'Bangalore',
        partnerType: 'Channel Partner / Reseller',
        yearsInBusiness: '1-3 years',
        message: '',
      });
    } catch (err) {
      setStatus({
        state: 'error',
        message: err.message || 'Could not connect to the server. Please retry later.',
        partnerId: '',
      });
    }
  };

  return (
    <div className="partner-page">
      {/* Hero Section */}
      <section
        className="py-5 text-white"
        style={{
          background: 'radial-gradient(circle at 10% 20%, rgba(13, 92, 59, 0.95), rgba(7, 30, 20, 0.98))',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}
      >
        <div className="container py-4 text-center">
          <span
            className="badge rounded-pill mb-3 px-3 py-2"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.12)', border: '1px solid rgba(255,255,255,0.2)' }}
          >
            <Handshake size={15} className="me-2 text-emerald-400" />
            BL Technologies Partner Network
          </span>
          <h1 className="display-5 fw-bold mb-3 text-white">
            Grow Your Business With BL Technologies
          </h1>
          <p className="lead mx-auto text-light opacity-90" style={{ maxWidth: '750px' }}>
            Partner with Karnataka’s premier provider of electronic security, biometric solutions, projectors, and IT infrastructure. Expand your service offerings and maximize your profitability.
          </p>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="section py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <p className="eyebrow text-uppercase fw-bold text-success mb-1" style={{ letterSpacing: '1px' }}>
              Why Collaborate
            </p>
            <h2 className="section-title__heading fw-bold">Partner Advantages</h2>
          </div>

          <div className="row g-4">
            {PARTNER_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div key={benefit.title} className="col-md-6 col-lg-3">
                  <div className="card h-100 border-0 shadow-sm p-4 rounded-3 text-center bg-white">
                    <div
                      className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle"
                      style={{ width: '56px', height: '56px', backgroundColor: '#ecfdf5', color: '#0d5c3b' }}
                    >
                      <Icon size={28} />
                    </div>
                    <h3 className="h6 fw-bold mb-2">{benefit.title}</h3>
                    <p className="text-muted small mb-0">{benefit.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Partnership Models */}
      <section className="section py-5">
        <div className="container">
          <div className="text-center mb-5">
            <p className="eyebrow text-uppercase fw-bold text-success mb-1" style={{ letterSpacing: '1px' }}>
              Engagement Programs
            </p>
            <h2 className="section-title__heading fw-bold">Choose Your Partnership Model</h2>
          </div>

          <div className="row g-4">
            {PARTNERSHIP_TIERS.map((tier) => (
              <div key={tier.tier} className="col-lg-4">
                <div className="card h-100 border rounded-4 p-4 shadow-sm d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-success-subtle text-success px-3 py-1 rounded-pill">
                        {tier.target}
                      </span>
                      <span className="badge bg-dark text-light rounded-pill small">{tier.badge}</span>
                    </div>
                    <h3 className="h5 fw-bold text-dark mt-2 mb-3">{tier.tier}</h3>
                    <ul className="list-unstyled d-flex flex-column gap-2 mb-4">
                      {tier.features.map((feat, i) => (
                        <li key={i} className="d-flex align-items-start gap-2 small text-secondary">
                          <CheckCircle2 size={16} className="text-success mt-1 flex-shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTier(tier.tier)}
                    className="btn btn-outline-success w-100 fw-semibold rounded-pill py-2"
                  >
                    Apply for this Tier
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Form Section */}
      <section id="partner-form" className="section py-5 bg-dark text-white">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5">
              <span className="badge bg-success mb-2 px-3 py-1">Onboarding</span>
              <h2 className="display-6 fw-bold mb-3 text-white">Become an Authorized Partner</h2>
              <p className="text-light opacity-75 mb-4">
                Fill in your company details. Our partnership manager will evaluate your application and share our dealership agreements and catalog pricelists.
              </p>

              <div className="d-flex flex-column gap-3 pt-3 border-top border-secondary">
                <div className="d-flex align-items-center gap-3">
                  <Phone size={20} className="text-success" />
                  <div>
                    <span className="d-block small text-light opacity-75">Direct Partner Desk</span>
                    <strong>{PHONE_LINKS[0]?.number || '+91 94480 34484'}</strong>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <Mail size={20} className="text-success" />
                  <div>
                    <span className="d-block small text-light opacity-75">Partnership Inquiries</span>
                    <strong>{COMPANY.email}</strong>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <MapPin size={20} className="text-success" />
                  <div>
                    <span className="d-block small text-light opacity-75">Headquarters</span>
                    <strong>Bangalore &middot; Mysore &middot; Mangalore</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card bg-white text-dark p-4 p-md-5 rounded-4 shadow-lg">
                <h3 className="h4 fw-bold mb-4">Partner Application Form</h3>

                {status.message && (
                  <div
                    className={`alert ${
                      status.state === 'success' ? 'alert-success' : 'alert-danger'
                    } mb-4`}
                    role="alert"
                  >
                    <div>{status.message}</div>
                    {status.partnerId && (
                      <div className="mt-1 fw-bold text-success font-monospace">
                        Application Ref: {status.partnerId}
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Company / Business Name *</label>
                      <input
                        type="text"
                        name="businessName"
                        required
                        value={formData.businessName}
                        onChange={handleChange}
                        placeholder="e.g. Acme Tech Solutions"
                        className="form-control"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Contact Person *</label>
                      <input
                        type="text"
                        name="contactPerson"
                        required
                        value={formData.contactPerson}
                        onChange={handleChange}
                        placeholder="Full Name"
                        className="form-control"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Business Email *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="name@company.com"
                        className="form-control"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Phone / Mobile Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="form-control"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">GSTIN (Optional)</label>
                      <input
                        type="text"
                        name="gstNumber"
                        value={formData.gstNumber}
                        onChange={handleChange}
                        placeholder="e.g. 29AABCA1234F1Z8"
                        className="form-control text-uppercase"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Operating City / Region</label>
                      <select
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="Bangalore">Bangalore</option>
                        <option value="Mysore">Mysore</option>
                        <option value="Mangalore">Mangalore</option>
                        <option value="Hubli">Hubli / Dharwad</option>
                        <option value="Other Karnataka">Other Region in Karnataka</option>
                        <option value="Outside Karnataka">Outside Karnataka</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small">Partnership Model</label>
                      <select
                        name="partnerType"
                        value={formData.partnerType}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="Channel Partner / Reseller">Channel Partner / Reseller (Silver Tier)</option>
                        <option value="Service & AMC Partner">Service &amp; AMC Partner (Gold Tier)</option>
                        <option value="Technology & Enterprise Partner">Technology &amp; Enterprise Partner (Platinum Tier)</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small">Brief Business Overview &amp; Capabilities</label>
                      <textarea
                        name="message"
                        rows="3"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell us about your current client base, team size, and products you deal in..."
                        className="form-control"
                      ></textarea>
                    </div>

                    <div className="col-12 mt-4">
                      <button
                        type="submit"
                        disabled={status.state === 'submitting'}
                        className="btn btn-success btn-lg w-100 fw-bold d-flex align-items-center justify-content-center gap-2 rounded-pill"
                        style={{ backgroundColor: '#0d5c3b', borderColor: '#0d5c3b' }}
                      >
                        <Send size={18} />
                        {status.state === 'submitting' ? 'Submitting Application...' : 'Submit Partnership Application'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

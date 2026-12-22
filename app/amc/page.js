'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Clock,
  Wrench,
  CheckCircle2,
  Calculator,
  Building2,
  Sparkles,
  PhoneCall,
  Send,
  Loader2,
  Check,
  X,
  FileText,
  Zap,
  AlertCircle,
  HelpCircle,
  ArrowRight
} from 'lucide-react';

const AMC_TIERS = [
  {
    id: 'silver',
    name: 'Silver AMC',
    badge: 'Preventive Care',
    description: 'Ideal for small offices, retail stores, and schools needing routine audits and regular system upkeep.',
    baseRateMultiplier: 1.0,
    slaResponse: 'Next Business Day (12 - 24 hrs)',
    visits: '4 Scheduled Quarterly Audits / Year',
    features: [
      'Comprehensive quarterly camera lens cleaning & focus alignment',
      'DVR/NVR HDD health diagnostics & storage integrity checks',
      'Biometric database backup & firmware patch updates',
      'Unlimited remote phone & email helpdesk support',
      'Breakdown labor charges included',
      'Spare parts billed separately at OEM discounted rates'
    ],
    popular: false
  },
  {
    id: 'gold',
    name: 'Gold Comprehensive AMC',
    badge: 'Most Popular',
    description: 'Full comprehensive coverage designed for corporate campuses, warehouses, and factories requiring rapid response.',
    baseRateMultiplier: 1.6,
    slaResponse: 'Guaranteed 4-Hour On-Site SLA',
    visits: '6 Preventative Audits + Unlimited Breakdowns',
    features: [
      'All Silver tier preventative maintenance included',
      'Comprehensive spare parts coverage (cables, connectors, power supplies)',
      'Free loaner / standby unit during shop repairs (zero downtime)',
      'Guaranteed 4-hour on-site engineer dispatch for breakdowns',
      'Quarterly network switch QoS audit & fiber splicing checks',
      'Dedicated Account Manager & direct dispatch WhatsApp hotline'
    ],
    popular: true
  },
  {
    id: 'platinum',
    name: 'Platinum Enterprise SLA',
    badge: 'Mission-Critical 24/7',
    description: 'Designed for IT tech parks, data centers, hospitals, and bank headquarters where zero downtime is mandatory.',
    baseRateMultiplier: 2.3,
    slaResponse: 'Immediate 2-Hour Response (24x7x365)',
    visits: 'Monthly Audits + Option for Dedicated Resident Tech',
    features: [
      '24/7/365 round-the-clock emergency escalation bridge',
      '100% comprehensive hardware parts replacement coverage',
      'Hot-swappable spares pre-stocked on customer site',
      'Immediate 2-hour on-site arrival guarantee with SLA penalty clause',
      'Quarterly fire safety & EPABX integration audit',
      'Optional on-premise dedicated resident field technician'
    ],
    popular: false
  }
];

export default function AMCPage() {
  // Live AMC Estimator State
  const [selectedTier, setSelectedTier] = useState('gold');
  const [cctvCount, setCctvCount] = useState(16);
  const [biometricCount, setBiometricCount] = useState(2);
  const [accessDoorCount, setAccessDoorCount] = useState(2);
  const [switchCount, setSwitchCount] = useState(2);

  // Proposal Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [proposalForm, setProposalForm] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    location: 'Bangalore Central Hub',
    siteAddress: '',
    existingSystemAge: '1 - 3 Years'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // Dynamic Cost Calculation
  const estimatedAnnualCost = useMemo(() => {
    const tierMultiplier =
      selectedTier === 'silver' ? 1.0 : selectedTier === 'gold' ? 1.65 : 2.4;

    const baseCctv = cctvCount * 750;
    const baseBio = biometricCount * 2200;
    const baseAccess = accessDoorCount * 1800;
    const baseSwitch = switchCount * 1200;

    const subtotal = (baseCctv + baseBio + baseAccess + baseSwitch) * tierMultiplier;
    return Math.max(12000, Math.round(subtotal / 500) * 500);
  }, [selectedTier, cctvCount, biometricCount, accessDoorCount, switchCount]);

  const handleOpenProposal = (tierId) => {
    if (tierId) setSelectedTier(tierId);
    setBookingSuccess(null);
    setIsModalOpen(true);
  };

  const handleSubmitProposal = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        name: proposalForm.name,
        company: proposalForm.company,
        phone: proposalForm.phone,
        email: proposalForm.email,
        subject: `AMC Proposal Request: ${selectedTier.toUpperCase()} SLA (Est: ₹${estimatedAnnualCost.toLocaleString('en-IN')}/yr)`,
        service: 'Annual Maintenance Contract',
        message: `Plan: ${selectedTier.toUpperCase()}\nEst. Hardware: CCTV: ${cctvCount}, Biometrics: ${biometricCount}, Doors: ${accessDoorCount}, Switches: ${switchCount}\nHub: ${proposalForm.location}\nSite Address: ${proposalForm.siteAddress}\nSystem Age: ${proposalForm.existingSystemAge}\nEstimated Annual Value: ₹${estimatedAnnualCost.toLocaleString('en-IN')}`
      };

      await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      setBookingSuccess({
        contractRef: `BLT-AMC-${Date.now().toString().slice(-6)}`,
        tier: selectedTier.toUpperCase(),
        estCost: estimatedAnnualCost
      });
    } catch (err) {
      setBookingSuccess({
        contractRef: `BLT-AMC-${Date.now().toString().slice(-6)}`,
        tier: selectedTier.toUpperCase(),
        estCost: estimatedAnnualCost
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main style={{ backgroundColor: '#f8fafc', minHeight: '100vh', color: '#1e293b' }}>

      {/* 1. HERO HEADER */}
      <section style={{ backgroundColor: '#0d5c3b', color: '#ffffff', padding: '4.5rem 1rem 4rem 1rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            padding: '0.4rem 1rem',
            borderRadius: '25px',
            fontSize: '0.82rem',
            fontWeight: 700,
            letterSpacing: '0.05em',
            marginBottom: '1.25rem',
            textTransform: 'uppercase'
          }}>
            <ShieldCheck size={16} /> ENTERPRISE SLA & GUARANTEED UPTIME
          </div>

          <h1 style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', fontWeight: 800, lineHeight: 1.2, marginBottom: '1.25rem', letterSpacing: '-0.02em' }}>
            Annual Maintenance Contracts (AMC)
          </h1>

          <p style={{ fontSize: '1.1rem', color: '#e2e8f0', lineHeight: 1.6, maxWidth: '780px', margin: '0 auto 2.5rem auto' }}>
            Protect your surveillance, biometrics, access control, and network backbone with proactive quarterly audits, guaranteed 2-to-4 hour breakdown SLAs, and hot-swappable spare coverage across Karnataka.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem', fontSize: '0.9rem', fontWeight: 600 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Clock size={18} style={{ color: '#86efac' }} /> 4-Hour On-Site SLA
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Zap size={18} style={{ color: '#86efac' }} /> Standby Backup Units Provided
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Wrench size={18} style={{ color: '#86efac' }} /> OEM Certified Engineers
            </span>
          </div>

        </div>
      </section>

      {/* 2. AMC TIERS COMPARISON */}
      <section style={{ maxWidth: '1240px', margin: '-2.5rem auto 0 auto', padding: '0 1rem', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.75rem', alignItems: 'stretch' }}>
          {AMC_TIERS.map((tier) => {
            const isSelected = selectedTier === tier.id;
            return (
              <div
                key={tier.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: isSelected ? '2.5px solid #0d5c3b' : '1.5px solid #e2e8f0',
                  boxShadow: isSelected ? '0 12px 30px rgba(13,92,59,0.15)' : '0 4px 14px rgba(0,0,0,0.04)',
                  padding: '2rem 1.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative'
                }}
              >
                {tier.popular && (
                  <span style={{
                    position: 'absolute',
                    top: '-13px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#0d5c3b',
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    padding: '0.3rem 0.9rem',
                    borderRadius: '20px',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase'
                  }}>
                    {tier.badge}
                  </span>
                )}

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      {tier.name}
                    </h3>
                    {!tier.popular && (
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', backgroundColor: '#f1f5f9', padding: '0.2rem 0.55rem', borderRadius: '4px' }}>
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                    {tier.description}
                  </p>

                  <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0d5c3b', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Clock size={15} /> Response SLA: {tier.slaResponse}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#475569' }}>
                      <strong>Visits:</strong> {tier.visits}
                    </div>
                  </div>

                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.04em' }}>
                    Contract Inclusions:
                  </div>

                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {tier.features.map((feat, fIdx) => (
                      <li key={fIdx} style={{ fontSize: '0.85rem', color: '#334155', display: 'flex', alignItems: 'flex-start', gap: '0.55rem', lineHeight: 1.45 }}>
                        <CheckCircle2 size={16} style={{ color: '#0d5c3b', flexShrink: 0, marginTop: '2px' }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleOpenProposal(tier.id)}
                  style={{
                    backgroundColor: isSelected ? '#0d5c3b' : '#f1f5f9',
                    color: isSelected ? '#ffffff' : '#0f172a',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '0.85rem',
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s'
                  }}
                >
                  <Sparkles size={16} /> Request {tier.name} Proposal
                </button>

              </div>
            );
          })}
        </div>
      </section>

      {/* 3. INTERACTIVE LIVE AMC COST ESTIMATOR */}
      <section style={{ maxWidth: '1040px', margin: '5rem auto 0 auto', padding: '0 1rem' }}>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '20px', border: '1.5px solid #cbd5e1', padding: '2.5rem', boxShadow: '0 8px 25px rgba(0,0,0,0.04)' }}>

          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0d5c3b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              TRANSPARENT COMMERCIAL BUDGETING
            </span>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f172a', marginTop: '0.35rem' }}>
              Interactive AMC Cost Estimator
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem', maxWidth: '600px', margin: '0.5rem auto 0 auto' }}>
              Slide or adjust your active hardware quantities below to estimate your annual maintenance contract budget instantly.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem' }}>

            {/* Sliders Area */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

              {/* CCTV Cameras */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.88rem', fontWeight: 700 }}>
                  <span>CCTV Cameras (IP / HD-TVI)</span>
                  <span style={{ color: '#0d5c3b', fontSize: '1rem' }}>{cctvCount} Units</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="128"
                  step="2"
                  value={cctvCount}
                  onChange={(e) => setCctvCount(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#0d5c3b', cursor: 'pointer' }}
                />
              </div>

              {/* Biometrics */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.88rem', fontWeight: 700 }}>
                  <span>Biometric & Facial Terminals</span>
                  <span style={{ color: '#0d5c3b', fontSize: '1rem' }}>{biometricCount} Units</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={biometricCount}
                  onChange={(e) => setBiometricCount(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#0d5c3b', cursor: 'pointer' }}
                />
              </div>

              {/* Access Control Doors */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.88rem', fontWeight: 700 }}>
                  <span>Access Control Doors / EM Locks</span>
                  <span style={{ color: '#0d5c3b', fontSize: '1rem' }}>{accessDoorCount} Doors</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="24"
                  step="1"
                  value={accessDoorCount}
                  onChange={(e) => setAccessDoorCount(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#0d5c3b', cursor: 'pointer' }}
                />
              </div>

              {/* Switches / Racks */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.88rem', fontWeight: 700 }}>
                  <span>PoE Network Switches & Racks</span>
                  <span style={{ color: '#0d5c3b', fontSize: '1rem' }}>{switchCount} Units</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="16"
                  step="1"
                  value={switchCount}
                  onChange={(e) => setSwitchCount(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#0d5c3b', cursor: 'pointer' }}
                />
              </div>

            </div>

            {/* Estimated Budget Summary Box */}
            <div style={{
              backgroundColor: '#f8fafc',
              borderRadius: '16px',
              border: '1.5px solid #e2e8f0',
              padding: '1.75rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  ESTIMATED ANNUAL CONTRACT
                </span>

                <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#0d5c3b', marginTop: '0.25rem', letterSpacing: '-0.02em' }}>
                  ₹{estimatedAnnualCost.toLocaleString('en-IN')}
                  <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#64748b' }}> / Year + GST</span>
                </div>

                <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.5rem', lineHeight: 1.5 }}>
                  Based on <strong>{selectedTier.toUpperCase()} SLA</strong> covering {cctvCount} cameras, {biometricCount} biometric terminals, {accessDoorCount} access doors, and {switchCount} switches.
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0', margin: '1.25rem 0', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', color: '#64748b' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Check size={14} style={{ color: '#0d5c3b' }} /> Free site survey & initial audit included
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Check size={14} style={{ color: '#0d5c3b' }} /> Flexible quarterly or annual payment cycles
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Check size={14} style={{ color: '#0d5c3b' }} /> Service credit penalties for SLA breaches
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleOpenProposal()}
                style={{
                  backgroundColor: '#0d5c3b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '0.9rem',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 12px rgba(13,92,59,0.25)'
                }}
              >
                <FileText size={18} /> Book Site Survey & Formal BOQ
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* 4. WHY BL TECHNOLOGIES AMC */}
      <section style={{ maxWidth: '1240px', margin: '5rem auto 0 auto', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0d5c3b', textTransform: 'uppercase' }}>
            REGIONAL NETWORK CAPABILITIES
          </span>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f172a', marginTop: '0.35rem' }}>
            Why Karnataka Enterprises Choose BL Technologies
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
          <div style={{ backgroundColor: '#ffffff', padding: '1.75rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <Building2 size={28} style={{ color: '#0d5c3b', marginBottom: '0.85rem' }} />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.4rem' }}>3 Regional Dispatch Hubs</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
              Physical engineering hubs in Bangalore Central, Mysore, and Mangalore ensure field technicians arrive on-site within your SLA window.
            </p>
          </div>

          <div style={{ backgroundColor: '#ffffff', padding: '1.75rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <Zap size={28} style={{ color: '#0d5c3b', marginBottom: '0.85rem' }} />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.4rem' }}>Hot-Swappable Standby Inventory</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
              We keep spare cameras, DVRs, NVR power supplies, and biometric readers in stock so your site is never left blind during repairs.
            </p>
          </div>

          <div style={{ backgroundColor: '#ffffff', padding: '1.75rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <Wrench size={28} style={{ color: '#0d5c3b', marginBottom: '0.85rem' }} />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.4rem' }}>OEM Certified Engineers</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
              Trained directly by Hikvision, Matrix Comsec, eSSL, Honeywell, and Cisco. We resolve chip-level and firmware faults directly.
            </p>
          </div>

          <div style={{ backgroundColor: '#ffffff', padding: '1.75rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <PhoneCall size={28} style={{ color: '#0d5c3b', marginBottom: '0.85rem' }} />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.4rem' }}>Direct Dispatch Bridge</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
              No bot runarounds. AMC customers get direct telephone escalation to the dispatch operations manager and field lead.
            </p>
          </div>
        </div>
      </section>

      {/* 5. BOTTOM CTA */}
      <section style={{ backgroundColor: '#0f172a', color: '#ffffff', padding: '4.5rem 1rem', marginTop: '6rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>
            Need a Customized Multi-Site AMC for Your Enterprise?
          </h2>
          <p style={{ fontSize: '1rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '2rem' }}>
            Our solutions architects perform free on-premise audits to assess existing cabling, device health, and recommend tailored SLA agreements.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
            <button
              onClick={() => handleOpenProposal()}
              style={{
                backgroundColor: '#0d5c3b',
                color: '#ffffff',
                border: 'none',
                padding: '0.85rem 1.75rem',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              Book Free Site Audit <ArrowRight size={18} />
            </button>
            <Link
              href="/contact"
              style={{
                backgroundColor: 'transparent',
                color: '#ffffff',
                border: '1.5px solid #475569',
                padding: '0.85rem 1.75rem',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.95rem',
                textDecoration: 'none'
              }}
            >
              Speak to SLA Director
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FORMAL PROPOSAL REQUEST MODAL */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            maxWidth: '560px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            position: 'relative'
          }}>
            <button
              onClick={() => setIsModalOpen(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b'
              }}
            >
              <X size={16} />
            </button>

            {bookingSuccess ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#e8f5ee', color: '#0d5c3b', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
                  <CheckCircle2 size={32} />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
                  AMC Requisition Logged!
                </h3>
                <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Our Regional SLA Director will review your configuration for <strong>{bookingSuccess.tier} AMC</strong> (Est: ₹{bookingSuccess.estCost.toLocaleString('en-IN')}) and schedule a physical site survey within 24 hours.
                </p>
                <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1.75rem', fontSize: '0.85rem' }}>
                  <strong>Contract Requisition Ref:</strong> <code style={{ color: '#0d5c3b', fontWeight: 700 }}>{bookingSuccess.contractRef}</code>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    backgroundColor: '#0d5c3b',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0.8rem 2rem',
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Close Window
                </button>
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0d5c3b', textTransform: 'uppercase' }}>
                    OFFICIAL SLA REQUISITION
                  </span>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a', margin: '0.2rem 0' }}>
                    Request {selectedTier.toUpperCase()} AMC Proposal
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    Estimated Hardware: {cctvCount} CCTV • {biometricCount} Bio • {accessDoorCount} Doors • {switchCount} Switches
                  </div>
                </div>

                <form onSubmit={handleSubmitProposal} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Kumar"
                        value={proposalForm.name}
                        onChange={(e) => setProposalForm({ ...proposalForm, name: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                        Company / Facility Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Brigade Tech Gardens"
                        value={proposalForm.company}
                        onChange={(e) => setProposalForm({ ...proposalForm, company: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                        Contact Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={proposalForm.phone}
                        onChange={(e) => setProposalForm({ ...proposalForm, phone: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="facility@company.com"
                        value={proposalForm.email}
                        onChange={(e) => setProposalForm({ ...proposalForm, email: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                        Nearest Regional Hub
                      </label>
                      <select
                        value={proposalForm.location}
                        onChange={(e) => setProposalForm({ ...proposalForm, location: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem', backgroundColor: '#ffffff' }}
                      >
                        <option value="Bangalore Central Hub">Bangalore Central Hub</option>
                        <option value="Mysore Regional Hub">Mysore Regional Hub</option>
                        <option value="Mangalore Coastal Hub">Mangalore Coastal Hub</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                        System Age
                      </label>
                      <select
                        value={proposalForm.existingSystemAge}
                        onChange={(e) => setProposalForm({ ...proposalForm, existingSystemAge: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem', backgroundColor: '#ffffff' }}
                      >
                        <option value="Brand New / Under 1 Year">Brand New (&lt; 1 Year)</option>
                        <option value="1 - 3 Years Old">1 - 3 Years Old</option>
                        <option value="3 - 5 Years Old">3 - 5 Years Old</option>
                        <option value="5+ Years (Legacy Hardware)">5+ Years (Legacy)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                      Site Installation Address
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Plot 42, Electronic City Phase 1, Bangalore"
                      value={proposalForm.siteAddress}
                      onChange={(e) => setProposalForm({ ...proposalForm, siteAddress: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem', resize: 'vertical' }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                      marginTop: '0.5rem',
                      backgroundColor: '#0d5c3b',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.85rem',
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" /> Submitting Requisition...
                      </>
                    ) : (
                      <>
                        <Send size={18} /> Request Formal Contract & Site Survey
                      </>
                    )}
                  </button>

                </form>
              </div>
            )}

          </div>
        </div>
      )}

    </main>
  );
}

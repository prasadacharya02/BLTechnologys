// next-app/app/partner/dashboard/page.js
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Package,
  FileText,
  PlusCircle,
  LogOut,
  CheckCircle2,
  Clock,
  Send
} from 'lucide-react';
import { COMPANY, PHONE_LINKS } from '../../../data/siteData';

const OEM_CATALOG = [
  {
    brand: 'Hikvision',
    model: 'DS-2CD2087G2-LU',
    category: 'CCTV Surveillance',
    desc: '4K ColorVu IP Bullet Camera (PoE, Built-in Mic, AcuSense AI)',
    mrp: '₹9,800',
    wholesalePrice: '₹6,450',
    warranty: '3 Years OEM',
    stock: 'In Stock (BLT Bangalore)'
  },
  {
    brand: 'eSSL',
    model: 'SilkBio-101TC',
    category: 'Biometrics & Access',
    desc: 'Face + Fingerprint Time Attendance & Access Control Terminal',
    mrp: '₹18,500',
    wholesalePrice: '₹12,800',
    warranty: '2 Years OEM',
    stock: 'In Stock (BLT Bangalore)'
  },
  {
    brand: 'Epson',
    model: 'EB-735Fi',
    category: 'Interactive AV',
    desc: 'Laser Ultra-Short Throw Interactive Classroom / Boardroom Projector',
    mrp: '₹1,55,000',
    wholesalePrice: '₹1,18,000',
    warranty: '3 Years OEM',
    stock: 'Available on Order'
  },
  {
    brand: 'D-Link',
    model: 'DGS-1210-28P',
    category: 'Enterprise Networking',
    desc: '24-Port Gigabit Smart Managed PoE+ Switch with 4 SFP Ports',
    mrp: '₹28,000',
    wholesalePrice: '₹19,500',
    warranty: 'Lifetime Ltd',
    stock: 'In Stock (BLT Bangalore)'
  }
];

export default function PartnerDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('catalog');
  const [leads, setLeads] = useState([
    {
      id: 'LD-9021',
      clientName: 'Prestige Meridian Commercial Hub',
      location: 'MG Road, Bangalore',
      type: '32-Camera 4K IP Setup',
      value: '₹3,40,000',
      status: 'Site Survey Scheduled'
    },
    {
      id: 'LD-8874',
      clientName: 'Vikas Composite PU College',
      location: 'Mysore Central',
      type: 'Interactive Laser AV Classrooms (x4)',
      value: '₹4,80,000',
      status: 'Quotation Approved'
    }
  ]);

  const [newLead, setNewLead] = useState({
    clientName: '',
    contactPerson: '',
    phone: '',
    city: 'Bangalore',
    projectScope: 'CCTV Surveillance & Access Control',
    estimatedBudget: '',
    details: ''
  });

  const [leadSubmitted, setLeadSubmitted] = useState(false);

  const handleLeadSubmit = (e) => {
    e.preventDefault();
    if (!newLead.clientName || !newLead.phone) return;

    const submitted = {
      id: `LD-${Math.floor(1000 + Math.random() * 9000)}`,
      clientName: newLead.clientName,
      location: newLead.city,
      type: newLead.projectScope,
      value: newLead.estimatedBudget || 'Under Evaluation',
      status: 'Registered & Awaiting Dispatch'
    };

    setLeads([submitted, ...leads]);
    setLeadSubmitted(true);
    setNewLead({
      clientName: '',
      contactPerson: '',
      phone: '',
      city: 'Bangalore',
      projectScope: 'CCTV Surveillance & Access Control',
      estimatedBudget: '',
      details: ''
    });

    setTimeout(() => {
      setLeadSubmitted(false);
      setActiveTab('leads');
    }, 1500);
  };

  return (
    <div className="partner-dashboard bg-light min-vh-100 pb-5">
      {/* Header Banner */}
      <section
        className="py-4 text-white"
        style={{
          background: 'radial-gradient(circle at 10% 20%, rgba(13, 92, 59, 0.95), rgba(7, 30, 20, 0.98))',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}
      >
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge bg-success px-3 py-1 rounded-pill">
                  Gold Channel Partner
                </span>
                <span className="badge bg-light text-dark px-2 py-1 rounded-pill small">
                  Code: PTR-KA-8841
                </span>
              </div>
              <h1 className="h3 fw-bold mb-1 text-white">Apex Infotech Solutions Pvt Ltd</h1>
              <p className="text-light opacity-75 small mb-0">
                Partner Account Manager: <strong className="text-white">Regional Desk Bangalore</strong> &middot; Wholesale Status: <span className="text-emerald-300 fw-bold">Active &amp; Verified</span>
              </p>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Link
                href="/partner"
                className="btn btn-outline-light btn-sm rounded-pill px-3"
              >
                Partner Program Info
              </Link>
              <button
                onClick={() => router.push('/account?tab=signin&role=partner')}
                className="btn btn-danger btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
              >
                <LogOut size={14} /> Log Out
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="container mt-4">
        {/* Metric Cards */}
        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-3 p-3 bg-white">
              <span className="text-muted small fw-semibold text-uppercase">Wholesale Discount</span>
              <h3 className="h4 fw-bold text-success mt-1 mb-0">25% Margin</h3>
              <span className="text-secondary small mt-1">Applicable across certified OEMs</span>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-3 p-3 bg-white">
              <span className="text-muted small fw-semibold text-uppercase">Active Tender Leads</span>
              <h3 className="h4 fw-bold text-dark mt-1 mb-0">{leads.length} Registered</h3>
              <span className="text-secondary small mt-1">2 in progress with BLT engineers</span>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-3 p-3 bg-white">
              <span className="text-muted small fw-semibold text-uppercase">SLA Technical Support</span>
              <h3 className="h4 fw-bold text-primary mt-1 mb-0">Level-3 Priority</h3>
              <span className="text-secondary small mt-1">4-Hour onsite response commitment</span>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-3 p-3 bg-white">
              <span className="text-muted small fw-semibold text-uppercase">Direct Dispatch Helpline</span>
              <h3 className="h5 fw-bold text-dark mt-1 mb-0">{PHONE_LINKS[0]?.number || '+91 94480 34484'}</h3>
              <span className="text-secondary small mt-1">Dedicated partner escalation line</span>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="d-flex gap-2 border-bottom pb-2 mb-4">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`btn rounded-pill px-4 fw-semibold ${
              activeTab === 'catalog' ? 'btn-success text-white' : 'btn-outline-secondary'
            }`}
            style={activeTab === 'catalog' ? { backgroundColor: '#0d5c3b', borderColor: '#0d5c3b' } : {}}
          >
            <Package size={16} className="me-2 d-inline" />
            Wholesale Catalog &amp; Pricing
          </button>

          <button
            onClick={() => setActiveTab('registerLead')}
            className={`btn rounded-pill px-4 fw-semibold ${
              activeTab === 'registerLead' ? 'btn-success text-white' : 'btn-outline-secondary'
            }`}
            style={activeTab === 'registerLead' ? { backgroundColor: '#0d5c3b', borderColor: '#0d5c3b' } : {}}
          >
            <PlusCircle size={16} className="me-2 d-inline" />
            Register Project / Tender Lead
          </button>

          <button
            onClick={() => setActiveTab('leads')}
            className={`btn rounded-pill px-4 fw-semibold ${
              activeTab === 'leads' ? 'btn-success text-white' : 'btn-outline-secondary'
            }`}
            style={activeTab === 'leads' ? { backgroundColor: '#0d5c3b', borderColor: '#0d5c3b' } : {}}
          >
            <FileText size={16} className="me-2 d-inline" />
            Submitted Projects ({leads.length})
          </button>
        </div>

        {/* TAB 1: WHOLESALE CATALOG */}
        {activeTab === 'catalog' && (
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
              <div>
                <h2 className="h5 fw-bold mb-1">OEM Partner Price Schedule</h2>
                <p className="text-muted small mb-0">Authorized dealer procurement prices for Karnataka region with genuine brand warranties.</p>
              </div>
              <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill small">
                ✓ Tax Invoices &amp; GST Input Credit Included
              </span>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Brand &amp; Model</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Standard MRP</th>
                    <th className="text-success">Partner Wholesale Price</th>
                    <th>Warranty</th>
                    <th>Stock Status</th>
                  </tr>
                </thead>
                <tbody>
                  {OEM_CATALOG.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <strong className="d-block">{item.brand}</strong>
                        <span className="small text-muted font-monospace">{item.model}</span>
                      </td>
                      <td>
                        <span className="badge bg-secondary-subtle text-secondary small">{item.category}</span>
                      </td>
                      <td className="small" style={{ maxWidth: '280px' }}>{item.desc}</td>
                      <td className="text-muted text-decoration-line-through small">{item.mrp}</td>
                      <td className="fw-bold text-success fs-6">{item.wholesalePrice}</td>
                      <td className="small">{item.warranty}</td>
                      <td>
                        <span className="badge bg-success-subtle text-success small">{item.stock}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: REGISTER NEW LEAD */}
        {activeTab === 'registerLead' && (
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white" style={{ maxWidth: '850px', margin: '0 auto' }}>
            <div className="mb-4">
              <h2 className="h5 fw-bold mb-1">Register New Project / Tender Lead</h2>
              <p className="text-muted small mb-0">
                Registering a project locks your dealership rights and deploys BL Technologies field technicians for site survey under your co-branding.
              </p>
            </div>

            {leadSubmitted && (
              <div className="alert alert-success d-flex align-items-center gap-2 mb-4">
                <CheckCircle2 size={18} />
                <span>Lead successfully registered! Redirecting to your projects overview...</span>
              </div>
            )}

            <form onSubmit={handleLeadSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Client / Enterprise Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sobha Corporate Office"
                    value={newLead.clientName}
                    onChange={(e) => setNewLead({ ...newLead, clientName: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Client Contact Person *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Hegde"
                    value={newLead.contactPerson}
                    onChange={(e) => setNewLead({ ...newLead, contactPerson: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Client Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98450 XXXXX"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Project Location / City</label>
                  <select
                    value={newLead.city}
                    onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
                    className="form-select"
                  >
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mysore">Mysore</option>
                    <option value="Mangalore">Mangalore</option>
                    <option value="Hubli">Hubli / Belgaum</option>
                    <option value="Other Karnataka">Other District in Karnataka</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Technical Scope</label>
                  <select
                    value={newLead.projectScope}
                    onChange={(e) => setNewLead({ ...newLead, projectScope: e.target.value })}
                    className="form-select"
                  >
                    <option value="CCTV Surveillance & Access Control">CCTV Surveillance &amp; Access Control</option>
                    <option value="Biometric Attendance & Turnstiles">Biometric Attendance &amp; Turnstiles</option>
                    <option value="Smart Interactive Classroom Projectors">Smart Interactive Classroom Projectors</option>
                    <option value="Structured Cabling & Server Rack Setup">Structured Cabling &amp; Server Rack Setup</option>
                    <option value="Annual Maintenance Contract (AMC)">Annual Maintenance Contract (AMC)</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Estimated Project Budget</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹2,50,000"
                    value={newLead.estimatedBudget}
                    onChange={(e) => setNewLead({ ...newLead, estimatedBudget: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">Detailed Project Requirements / Site Notes</label>
                  <textarea
                    rows="3"
                    placeholder="Mention camera counts, distances, timeline, or if an immediate site inspection is needed..."
                    value={newLead.details}
                    onChange={(e) => setNewLead({ ...newLead, details: e.target.value })}
                    className="form-control"
                  ></textarea>
                </div>

                <div className="col-12 mt-4">
                  <button
                    type="submit"
                    className="btn btn-success fw-bold px-4 py-2 rounded-pill d-flex align-items-center gap-2"
                    style={{ backgroundColor: '#0d5c3b', borderColor: '#0d5c3b' }}
                  >
                    <Send size={16} /> Register Lead for Co-Execution
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: SUBMITTED LEADS OVERVIEW */}
        {activeTab === 'leads' && (
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h2 className="h5 fw-bold mb-3">Registered Projects &amp; Commissions</h2>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Lead Ref</th>
                    <th>Client Name</th>
                    <th>Location</th>
                    <th>Scope</th>
                    <th>Estimated Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((l) => (
                    <tr key={l.id}>
                      <td className="fw-mono text-muted small">{l.id}</td>
                      <td><strong>{l.clientName}</strong></td>
                      <td>{l.location}</td>
                      <td><span className="badge bg-light text-dark border">{l.type}</span></td>
                      <td className="fw-semibold text-success">{l.value}</td>
                      <td>
                        <span className="badge bg-info-subtle text-info-emphasis px-3 py-1 rounded-pill small">
                          <Clock size={12} className="me-1 d-inline" />
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

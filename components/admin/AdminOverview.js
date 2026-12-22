'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Inbox,
  LoaderCircle,
  Sparkles,
  TrendingUp,
  Wrench,
  Users,
  ShieldCheck,
  Layers,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  FileText,
  AlertCircle,
} from 'lucide-react';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function AdminOverview() {
  const [payload, setPayload] = useState(null);
  const [serviceReqs, setServiceReqs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  // Selected item modals
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [assignedTech, setAssignedTech] = useState('');
  const [ticketStatus, setTicketStatus] = useState('');
  const [kycStatus, setKycStatus] = useState('');
  const [adminRemarks, setAdminRemarks] = useState('');

  const loadOverview = useCallback(async (signal) => {
    setLoading(true);
    setError('');

    try {
      const [enqRes, reqRes, empRes] = await Promise.allSettled([
        fetch('/api/admin/enquiries?page=1&limit=10', { cache: 'no-store', signal }),
        fetch('/api/service-requests', { cache: 'no-store', signal }),
        fetch('/api/employee/applications', { cache: 'no-store', signal }),
      ]);

      if (enqRes.status === 'fulfilled' && enqRes.value.ok) {
        const enqBody = await enqRes.value.json().catch(() => ({}));
        setPayload(enqBody);
      } else {
        setPayload({ stats: { total: 0, new: 0, recent7Days: 0 }, data: [] });
      }

      if (reqRes.status === 'fulfilled' && reqRes.value.ok) {
        const reqBody = await reqRes.value.json().catch(() => ({}));
        setServiceReqs(reqBody.data || reqBody.requests || (Array.isArray(reqBody) ? reqBody : []));
      } else {
        setServiceReqs([]);
      }

      if (empRes.status === 'fulfilled' && empRes.value.ok) {
        const empBody = await empRes.value.json().catch(() => ({}));
        setCandidates(empBody.data || empBody.applications || []);
      } else {
        setCandidates([]);
      }
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Dashboard data is unavailable.');
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadOverview(controller.signal);
    return () => controller.abort();
  }, [loadOverview]);

  // Handle Technician Dispatch update
  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    try {
      const res = await fetch('/api/service-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: selectedTicket.ticketId || selectedTicket.id,
          id: selectedTicket._id || selectedTicket.id || selectedTicket.ticketId,
          status: ticketStatus || selectedTicket.status,
          assignedTechnician: assignedTech || selectedTicket.assignedTechnician,
          assignedTo: assignedTech || selectedTicket.assignedTo,
        }),
      });

      if (res.ok) {
        setActionMessage(`Ticket ${selectedTicket.ticketId} updated successfully.`);
        setSelectedTicket(null);
        loadOverview(new AbortController().signal);
        setTimeout(() => setActionMessage(''), 4000);
      }
    } catch {
      setActionMessage('Failed to update ticket dispatch.');
    }
  };

  // Handle Candidate KYC Status update
  const handleUpdateKYC = async (e) => {
    e.preventDefault();
    if (!selectedCandidate) return;

    try {
      const res = await fetch('/api/employee/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: selectedCandidate.applicationId || selectedCandidate.id,
          status: kycStatus || selectedCandidate.status,
          adminRemarks: adminRemarks || selectedCandidate.adminRemarks || selectedCandidate.interviewNotes,
          interviewNotes: adminRemarks || selectedCandidate.adminRemarks || selectedCandidate.interviewNotes,
        }),
      });

      if (res.ok) {
        setActionMessage(`Candidate ${selectedCandidate.fullName} status updated.`);
        setSelectedCandidate(null);
        loadOverview(new AbortController().signal);
        setTimeout(() => setActionMessage(''), 4000);
      }
    } catch {
      setActionMessage('Failed to update KYC status.');
    }
  };

  const stats = payload?.stats || { total: 0, new: 0, recent7Days: 0 };
  const rows = payload?.data || [];
  const pendingServiceReqs = serviceReqs.filter((r) => r.status === 'Submitted' || r.status === 'New' || r.status === 'pending');
  const pendingKYC = candidates.filter((c) => c.status === 'Under Review' || c.status === 'Pending KYC Review');

  return (
    <div className="admin-overview">
      {/* Toast Feedback */}
      {actionMessage && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-3 py-2 px-3 rounded-3" role="alert">
          <CheckCircle2 size={18} className="text-success" />
          <span style={{ fontSize: '13.5px' }}>{actionMessage}</span>
        </div>
      )}

      {/* Top Stat Cards */}
      <div className="admin-stat-grid mb-4">
        {/* Total Inquiries */}
        <article className="admin-stat-card">
          <span className="admin-stat-icon admin-stat-icon--green">
            <Inbox size={20} aria-hidden="true" />
          </span>
          <p>Total Enquiries</p>
          <strong>{stats.total}</strong>
          <span className="admin-stat-note">Website leads</span>
        </article>

        {/* Active Service Tickets */}
        <article className="admin-stat-card">
          <span className="admin-stat-icon" style={{ backgroundColor: 'rgba(234, 179, 8, 0.15)', color: '#eab308' }}>
            <Wrench size={20} aria-hidden="true" />
          </span>
          <p>Service Tickets</p>
          <strong>{serviceReqs.length}</strong>
          <span className="admin-stat-note">
            {pendingServiceReqs.length > 0 ? `${pendingServiceReqs.length} Awaiting Dispatch` : 'All assigned'}
          </span>
        </article>

        {/* Staff KYC Verification */}
        <article className="admin-stat-card">
          <span className="admin-stat-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
            <ShieldCheck size={20} aria-hidden="true" />
          </span>
          <p>Staff Applications</p>
          <strong>{candidates.length}</strong>
          <span className="admin-stat-note">
            {pendingKYC.length > 0 ? `${pendingKYC.length} Pending Review` : 'Up to date'}
          </span>
        </article>

        {/* 7-Day Activity */}
        <article className="admin-stat-card">
          <span className="admin-stat-icon admin-stat-icon--blue">
            <TrendingUp size={20} aria-hidden="true" />
          </span>
          <p>7-Day Activity</p>
          <strong>{stats.recent7Days}</strong>
          <span className="admin-stat-note">Recent traffic</span>
        </article>
      </div>

      {/* Quick Action Navigation Bar */}
      <div
        className="p-3 mb-4 rounded-3 d-flex flex-wrap align-items-center justify-content-between gap-3"
        style={{
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
        }}
      >
        <div className="d-flex align-items-center gap-2">
          <Sparkles size={18} style={{ color: '#86efac' }} />
          <span className="text-white fw-semibold" style={{ fontSize: '13.5px' }}>
            Quick Admin Workflows:
          </span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link
            href="/service-request"
            className="btn btn-sm d-inline-flex align-items-center gap-1.5"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.2)',
              color: '#6ee7b7',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: '20px',
              fontSize: '12px',
              padding: '4px 12px',
            }}
          >
            <Wrench size={13} />
            <span>Submit Client Ticket</span>
            <ExternalLink size={11} />
          </Link>

          <Link
            href="/employee/register"
            className="btn btn-sm d-inline-flex align-items-center gap-1.5"
            style={{
              backgroundColor: 'rgba(99, 102, 241, 0.2)',
              color: '#c7d2fe',
              border: '1px solid rgba(99, 102, 241, 0.4)',
              borderRadius: '20px',
              fontSize: '12px',
              padding: '4px 12px',
            }}
          >
            <Users size={13} />
            <span>Staff KYC Portal</span>
            <ExternalLink size={11} />
          </Link>

          <Link
            href="/technician"
            className="btn btn-sm d-inline-flex align-items-center gap-1.5"
            style={{
              backgroundColor: 'rgba(14, 165, 233, 0.2)',
              color: '#bae6fd',
              border: '1px solid rgba(14, 165, 233, 0.4)',
              borderRadius: '20px',
              fontSize: '12px',
              padding: '4px 12px',
            }}
          >
            <Layers size={13} />
            <span>Technician Execution</span>
            <ExternalLink size={11} />
          </Link>
        </div>
      </div>

      {/* Grid: Active Service Tickets & Candidate Applications */}
      <div className="row g-4 mb-4">
        {/* 1. Service Tickets Panel */}
        <div className="col-lg-6">
          <section
            className="admin-panel h-100"
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '1.25rem',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <p className="admin-eyebrow text-uppercase mb-1" style={{ fontSize: '11px', color: '#eab308' }}>
                  Field Operations
                </p>
                <h3 className="h6 text-white mb-0">Active Service Tickets</h3>
              </div>
              <span className="badge bg-warning text-dark">{serviceReqs.length} Total</span>
            </div>

            {serviceReqs.length === 0 ? (
              <div className="text-center py-4 text-white-50" style={{ fontSize: '13px' }}>
                <CheckCircle2 size={24} className="text-success mb-2 d-block mx-auto" />
                <p className="mb-1 text-white">No active service requests</p>
                <p className="text-white-50 small mb-2">New client tickets submitted at /service-request will appear here with GPS coordinates and photos.</p>
                <Link href="/service-request" className="btn btn-sm btn-outline-success rounded-pill px-3" style={{ fontSize: '12px' }}>
                  Open Service Request Form
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-dark table-hover mb-0" style={{ fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ color: 'rgba(255,255,255,0.6)' }}>
                      <th>Ticket ID</th>
                      <th>Client</th>
                      <th>Category</th>
                      <th>Technician</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {serviceReqs.map((ticket) => (
                      <tr key={ticket.ticketId || ticket.id || ticket._id}>
                        <td className="fw-mono text-warning fw-bold">{ticket.ticketId}</td>
                        <td>
                          <div className="fw-semibold text-white">{ticket.clientName}</div>
                          <div className="text-white-50" style={{ fontSize: '11px' }}>
                            {ticket.phone}
                          </div>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              backgroundColor:
                                ticket.category === 'Service with Warranty' || ticket.serviceCategory === 'Service with Warranty'
                                  ? 'rgba(16, 185, 129, 0.25)'
                                  : ticket.category === 'Service without Warranty' || ticket.serviceCategory === 'Service without Warranty'
                                  ? 'rgba(239, 68, 68, 0.25)'
                                  : 'rgba(14, 165, 233, 0.25)',
                              color: '#fff',
                              fontSize: '10px',
                            }}
                          >
                            {ticket.category || ticket.serviceCategory || 'General'}
                          </span>
                        </td>
                        <td>
                          <span className="text-white-50" style={{ fontSize: '11.5px' }}>
                            {ticket.assignedTechnician || ticket.assignedTo || 'Unassigned'}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              setSelectedTicket(ticket);
                              setAssignedTech(ticket.assignedTechnician || ticket.assignedTo || 'Field Operations Team - Bangalore');
                              setTicketStatus(ticket.status || 'Assigned');
                            }}
                            className="btn btn-sm btn-outline-warning py-1 px-2"
                            style={{ fontSize: '11px', borderRadius: '6px' }}
                          >
                            Dispatch
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* 2. Staff KYC Applications Panel */}
        <div className="col-lg-6">
          <section
            className="admin-panel h-100"
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '1.25rem',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <p className="admin-eyebrow text-uppercase mb-1" style={{ fontSize: '11px', color: '#818cf8' }}>
                  Recruitment & HR
                </p>
                <h3 className="h6 text-white mb-0">Candidate KYC Applications</h3>
              </div>
              <span className="badge" style={{ backgroundColor: 'rgba(99, 102, 241, 0.3)', color: '#c7d2fe' }}>
                {candidates.length} Applicants
              </span>
            </div>

            {candidates.length === 0 ? (
              <div className="text-center py-4 text-white-50" style={{ fontSize: '13px' }}>
                <Clock size={24} className="text-info mb-2 d-block mx-auto" />
                <p className="mb-1 text-white">No candidate applications in queue</p>
                <p className="text-white-50 small mb-2">New job applicants who register at /employee/register with PAN & Aadhaar will appear here for verification.</p>
                <Link href="/employee/register" className="btn btn-sm btn-outline-info rounded-pill px-3" style={{ fontSize: '12px' }}>
                  Open Employee KYC Portal
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-dark table-hover mb-0" style={{ fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ color: 'rgba(255,255,255,0.6)' }}>
                      <th>App ID</th>
                      <th>Candidate</th>
                      <th>PAN / Aadhaar</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.map((app) => (
                      <tr key={app.id || app.applicationId}>
                        <td className="fw-mono text-info fw-bold">{app.applicationId}</td>
                        <td>
                          <div className="fw-semibold text-white">{app.fullName}</div>
                          <div className="text-white-50" style={{ fontSize: '11px' }}>
                            {app.appliedRole || app.roleApplied} ({app.city})
                          </div>
                        </td>
                        <td>
                          <div className="fw-mono text-white-50" style={{ fontSize: '11px' }}>
                            PAN: {app.panNumber}
                          </div>
                          <div className="fw-mono text-white-50" style={{ fontSize: '11px' }}>
                            UID: {app.aadhaarNumber}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              app.status === 'Approved - Credentials Issued' || app.status === 'Approved & Onboarded'
                                ? 'bg-success'
                                : app.status === 'Shortlisted for Interview' || app.status === 'Interview Scheduled'
                                ? 'bg-primary'
                                : app.status === 'Rejected'
                                ? 'bg-danger'
                                : 'bg-warning text-dark'
                            }`}
                            style={{ fontSize: '10px' }}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              setSelectedCandidate(app);
                              setKycStatus(app.status || 'Approved & Onboarded');
                              setAdminRemarks(app.adminRemarks || app.interviewNotes || 'KYC Verified. Field credentials issued.');
                            }}
                            className="btn btn-sm btn-outline-info py-1 px-2"
                            style={{ fontSize: '11px', borderRadius: '6px' }}
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Website Enquiries Table */}
      <section className="admin-panel admin-recent-panel" aria-labelledby="recent-enquiries-title">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">LATEST ACTIVITY</p>
            <h2 id="recent-enquiries-title">Website Enquiries</h2>
          </div>
          <Link className="admin-text-link" href="/admin/enquiries">
            View all <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {rows.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">
              <Inbox size={24} aria-hidden="true" />
            </div>
            <h3>No enquiries yet</h3>
            <p>New inquiries submitted from the website contact and service forms will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table admin-recent-table">
              <thead>
                <tr>
                  <th scope="col">Customer</th>
                  <th scope="col">Service</th>
                  <th scope="col">Received</th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="visually-hidden">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>
                      <Link className="admin-customer-link" href={`/admin/enquiries/${enquiry.id}`}>
                        {enquiry.name || 'Unnamed contact'}
                      </Link>
                      <span className="admin-cell-secondary">
                        {enquiry.email || enquiry.phone || 'No contact detail'}
                      </span>
                    </td>
                    <td>{enquiry.service || '—'}</td>
                    <td className="admin-date-cell">{formatDate(enquiry.createdAt)}</td>
                    <td>
                      <span className={`admin-status-badge admin-status-badge--${enquiry.status}`}>
                        {enquiry.status === 'reviewed' ? 'Reviewed' : 'New'}
                      </span>
                    </td>
                    <td>
                      <Link
                        className="admin-row-arrow"
                        href={`/admin/enquiries/${enquiry.id}`}
                        aria-label={`View ${enquiry.name || 'enquiry'}`}
                      >
                        <ArrowRight size={17} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* MODAL 1: Technician Dispatch Modal */}
      {selectedTicket && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)', zIndex: 1050, backdropFilter: 'blur(4px)' }}
        >
          <div
            className="card text-white p-4"
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '16px',
              maxWidth: '520px',
              width: '100%',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 text-warning d-flex align-items-center gap-2">
                <Wrench size={18} />
                <span>Dispatch Ticket: {selectedTicket.ticketId}</span>
              </h5>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="btn-close btn-close-white"
              />
            </div>

            <p className="text-white-50 mb-2" style={{ fontSize: '13px' }}>
              <strong>Client:</strong> {selectedTicket.clientName} ({selectedTicket.phone})
            </p>
            <p className="text-white-50 mb-2" style={{ fontSize: '13px' }}>
              <strong>Category:</strong> {selectedTicket.category || selectedTicket.serviceCategory} &middot; {selectedTicket.serviceType}
            </p>
            <p className="text-white-50 mb-3" style={{ fontSize: '13px' }}>
              <strong>Issue:</strong> {selectedTicket.description}
            </p>

            {(selectedTicket.gpsLocation?.mapsUrl || selectedTicket.gpsUrl) && (
              <a
                href={selectedTicket.gpsLocation?.mapsUrl || selectedTicket.gpsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-info d-inline-flex align-items-center gap-1 mb-3"
                style={{ fontSize: '12px' }}
              >
                <MapPin size={13} />
                <span>Open Client GPS Coordinates in Google Maps</span>
              </a>
            )}

            <form onSubmit={handleUpdateTicket}>
              <div className="mb-3">
                <label className="form-label text-white-50" style={{ fontSize: '12px' }}>
                  Assign Field Technician / Team
                </label>
                <select
                  className="form-select bg-dark text-white border-secondary"
                  value={assignedTech}
                  onChange={(e) => setAssignedTech(e.target.value)}
                >
                  <option value="Ramesh Kumar (Sr. CCTV & Security) - Bangalore">Ramesh Kumar (Sr. CCTV & Security) - Bangalore</option>
                  <option value="Suresh Patil (Biometrics & Access) - Mysore">Suresh Patil (Biometrics & Access) - Mysore</option>
                  <option value="Mahesh Naik (EPABX & Fire Safety) - Mangalore">Mahesh Naik (EPABX & Fire Safety) - Mangalore</option>
                  <option value="Field Operations Team - Bangalore">Field Operations Team - Bangalore</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label text-white-50" style={{ fontSize: '12px' }}>
                  Ticket Status
                </label>
                <select
                  className="form-select bg-dark text-white border-secondary"
                  value={ticketStatus}
                  onChange={(e) => setTicketStatus(e.target.value)}
                >
                  <option value="Submitted">Submitted (New)</option>
                  <option value="Assigned">Assigned to Engineer</option>
                  <option value="In-Progress">In-Progress on Site</option>
                  <option value="Completed">Completed & Verified</option>
                </select>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="btn btn-sm btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-sm btn-success px-3">
                  Confirm Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Candidate KYC Review Modal */}
      {selectedCandidate && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)', zIndex: 1050, backdropFilter: 'blur(4px)' }}
        >
          <div
            className="card text-white p-4"
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '16px',
              maxWidth: '520px',
              width: '100%',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 text-info d-flex align-items-center gap-2">
                <ShieldCheck size={18} />
                <span>KYC Review: {selectedCandidate.applicationId}</span>
              </h5>
              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                className="btn-close btn-close-white"
              />
            </div>

            <div className="p-3 mb-3 rounded-3" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
              <div className="fw-bold text-white mb-1">{selectedCandidate.fullName}</div>
              <div className="text-white-50" style={{ fontSize: '12.5px' }}>
                {selectedCandidate.email} &middot; {selectedCandidate.phone}
              </div>
              <div className="text-white-50" style={{ fontSize: '12.5px' }}>
                Role: {selectedCandidate.appliedRole || selectedCandidate.roleApplied} ({selectedCandidate.experienceYears || selectedCandidate.experience} Exp)
              </div>
              <div className="mt-2 pt-2 border-top border-secondary border-opacity-25 d-flex gap-3">
                <span className="badge bg-secondary">PAN: {selectedCandidate.panNumber}</span>
                <span className="badge bg-secondary">UID: {selectedCandidate.aadhaarNumber}</span>
              </div>
            </div>

            <form onSubmit={handleUpdateKYC}>
              <div className="mb-3">
                <label className="form-label text-white-50" style={{ fontSize: '12px' }}>
                  KYC & Application Decision
                </label>
                <select
                  className="form-select bg-dark text-white border-secondary"
                  value={kycStatus}
                  onChange={(e) => setKycStatus(e.target.value)}
                >
                  <option value="Approved & Onboarded">Approved & Onboarded</option>
                  <option value="Interview Scheduled">Interview Scheduled</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label text-white-50" style={{ fontSize: '12px' }}>
                  Candidate Tracker Message (Visible on /employee/track)
                </label>
                <textarea
                  className="form-control bg-dark text-white border-secondary"
                  rows={3}
                  value={adminRemarks}
                  onChange={(e) => setAdminRemarks(e.target.value)}
                  placeholder="e.g. KYC verified. Please report to Bangalore HQ on Monday..."
                />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCandidate(null)}
                  className="btn btn-sm btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-sm btn-primary px-3">
                  Save Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-overview-footnote mt-3">
        <LoaderCircle size={14} aria-hidden="true" /> Live data synchronized with BL Technologies centralized services.
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Wrench,
  Navigation,
  Phone,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MapPin,
  Calendar,
  User,
  Shield,
  FileText,
  Camera,
  X,
  Search,
  Check,
  Send,
  Loader2,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

const TECHNICIANS_LIST = [
  { id: 'all', name: 'All Field Engineers', hub: 'All Hubs' },
  { id: 'tech-1', name: 'Ramesh Kumar (Sr. CCTV & Security)', hub: 'Bangalore Central Hub' },
  { id: 'tech-2', name: 'Suresh Patil (Biometrics & Access)', hub: 'Mysore Regional Hub' },
  { id: 'tech-3', name: 'Mahesh Naik (EPABX & Fire Safety)', hub: 'Mangalore Coastal Hub' },
  { id: 'tech-4', name: 'Venkatesh Rao (Network & Fibre Splicing)', hub: 'Bangalore Central Hub' }
];

export default function TechnicianPortal() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTech, setSelectedTech] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active'); // 'active', 'In-Progress', 'Completed', 'all'
  const [searchTerm, setSearchTerm] = useState('');

  // Ticket Completion Modal State
  const [closingTicket, setClosingTicket] = useState(null);
  const [resolutionData, setResolutionData] = useState({
    actionTaken: '',
    spareParts: '',
    customerSigned: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Photo viewer modal
  const [activePhoto, setActivePhoto] = useState(null);

  // Fetch Tickets from API
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/service-requests');
      if (res.ok) {
        const data = await res.json();
        setTickets(Array.isArray(data) ? data : data.requests || []);
      }
    } catch (err) {
      console.error('Error fetching field tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Update Ticket Status
  const handleUpdateStatus = async (ticketId, newStatus, additionalData = {}) => {
    try {
      const res = await fetch('/api/service-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: ticketId,
          status: newStatus,
          ...additionalData
        })
      });

      // Optimistically update local state
      setTickets((prev) =>
        prev.map((t) =>
          (t._id === ticketId || t.id === ticketId)
            ? { ...t, status: newStatus, ...additionalData }
            : t
        )
      );

      if (closingTicket) {
        setClosingTicket(null);
      }
    } catch (err) {
      console.error('Failed to update ticket status:', err);
    }
  };

  // Submit Job Closure
  const handleCompleteJob = async (e) => {
    e.preventDefault();
    if (!closingTicket) return;
    setIsSubmitting(true);

    const ticketId = closingTicket._id || closingTicket.id;
    await handleUpdateStatus(ticketId, 'Completed', {
      resolutionRemarks: resolutionData.actionTaken,
      sparePartsUsed: resolutionData.spareParts,
      completedAt: new Date().toISOString()
    });

    setIsSubmitting(false);
    setClosingTicket(null);
    setResolutionData({ actionTaken: '', spareParts: '', customerSigned: true });
  };

  // Filtered Tickets
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      (ticket.ticketId || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (ticket.clientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (ticket.serviceType || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (ticket.city || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTech =
      selectedTech === 'all' ||
      (ticket.assignedTo && ticket.assignedTo.toLowerCase().includes(selectedTech.replace('tech-', '')));

    let matchesStatus = true;
    if (statusFilter === 'active') {
      matchesStatus = ticket.status !== 'Completed' && ticket.status !== 'Closed';
    } else if (statusFilter !== 'all') {
      matchesStatus = ticket.status === statusFilter;
    }

    return matchesSearch && matchesTech && matchesStatus;
  });

  return (
    <main style={{ backgroundColor: '#f1f5f9', minHeight: '100vh', color: '#1e293b', paddingBottom: '5rem' }}>

      {/* 1. TOP HEADER & TECHNICIAN SELECTOR */}
      <header style={{ backgroundColor: '#0d5c3b', color: '#ffffff', padding: '1.5rem 1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span style={{ backgroundColor: '#10b981', color: '#ffffff', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.04em' }}>
                FIELD EXECUTION
              </span>
              <span style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Live Engineering Portal</span>
            </div>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, letterSpacing: '-0.01em' }}>
              Field Technician Dispatch Console
            </h1>
          </div>

          {/* Quick Refresh & Switch Engineer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'rgba(255,255,255,0.12)', padding: '0.4rem 0.8rem', borderRadius: '8px' }}>
              <User size={15} style={{ color: '#86efac' }} />
              <select
                value={selectedTech}
                onChange={(e) => setSelectedTech(e.target.value)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {TECHNICIANS_LIST.map((t) => (
                  <option key={t.id} value={t.id} style={{ color: '#0f172a' }}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={fetchTickets}
              disabled={loading}
              style={{
                backgroundColor: '#ffffff',
                color: '#0d5c3b',
                border: 'none',
                padding: '0.55rem 0.85rem',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer'
              }}
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
              Sync
            </button>
          </div>

        </div>
      </header>

      {/* 2. STATS & QUICK FILTER BAR */}
      <section style={{ maxWidth: '1200px', margin: '1.5rem auto 0 auto', padding: '0 1rem' }}>
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '1rem',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
        }}>

          {/* Search Box */}
          <div style={{ position: 'relative', flex: '1 1 260px', minWidth: '220px' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search ticket ID, client, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.6rem 0.85rem 0.6rem 2.4rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.88rem',
                outline: 'none'
              }}
            />
          </div>

          {/* Filter Status Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {[
              { id: 'active', label: 'Active Jobs' },
              { id: 'In-Progress', label: 'On-Site / In-Progress' },
              { id: 'Completed', label: 'Resolved' },
              { id: 'all', label: 'All Records' }
            ].map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  style={{
                    padding: '0.5rem 0.9rem',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    fontWeight: active ? 700 : 500,
                    border: active ? '1px solid #0d5c3b' : '1px solid #e2e8f0',
                    backgroundColor: active ? '#0d5c3b' : '#f8fafc',
                    color: active ? '#ffffff' : '#475569',
                    cursor: 'pointer'
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* 3. TICKET CARDS FEED */}
      <section style={{ maxWidth: '1200px', margin: '1.5rem auto 0 auto', padding: '0 1rem' }}>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', backgroundColor: '#ffffff', borderRadius: '12px' }}>
            <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto 1rem auto', color: '#0d5c3b' }} />
            <p style={{ color: '#64748b', fontSize: '0.92rem' }}>Loading active dispatch work orders...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
            <CheckCircle2 size={42} style={{ margin: '0 auto 1rem auto', color: '#10b981' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>
              All Work Orders Up to Date!
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem' }}>
              No tickets found matching the selected engineer or filter criteria.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {filteredTickets.map((ticket) => {
              const ticketKey = ticket._id || ticket.id || ticket.ticketId;
              const isUrgent = ticket.isUrgent || ticket.urgency === 'High' || ticket.serviceCategory === 'Service without Warranty';
              const isInProgress = ticket.status === 'In-Progress';
              const isCompleted = ticket.status === 'Completed' || ticket.status === 'Closed';

              return (
                <div
                  key={ticketKey}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 3px 10px rgba(0,0,0,0.03)',
                    overflow: 'hidden',
                    borderLeft: isCompleted
                      ? '5px solid #10b981'
                      : isInProgress
                      ? '5px solid #0284c7'
                      : isUrgent
                      ? '5px solid #ef4444'
                      : '5px solid #f59e0b'
                  }}
                >

                  {/* Card Header */}
                  <div style={{
                    padding: '1rem 1.25rem',
                    backgroundColor: '#f8fafc',
                    borderBottom: '1px solid #f1f5f9',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                        {ticket.ticketId || 'BLT-SR-NEW'}
                      </span>
                      {isUrgent && (
                        <span style={{ backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '0.7rem', fontWeight: 800, padding: '0.15rem 0.5rem', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                          <AlertTriangle size={12} /> CRITICAL BREAKDOWN
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '0.25rem 0.65rem',
                        borderRadius: '20px',
                        backgroundColor: isCompleted ? '#dcfce7' : isInProgress ? '#e0f2fe' : '#fef3c7',
                        color: isCompleted ? '#15803d' : isInProgress ? '#0369a1' : '#b45309'
                      }}>
                        {ticket.status || 'Assigned'}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString() : 'Today'}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: '1.25rem' }}>

                    {/* Top Info Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>

                      {/* Client Info */}
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                          Client / Location
                        </div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                          {ticket.clientName || 'Commercial Client'}
                        </div>
                        {ticket.organization && (
                          <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                            {ticket.organization}
                          </div>
                        )}
                        <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <MapPin size={13} style={{ color: '#0d5c3b' }} />
                          {ticket.address || ticket.city || 'Karnataka Hub'}
                        </div>
                      </div>

                      {/* Service Type & Category */}
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                          Service Requisition
                        </div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0d5c3b' }}>
                          {ticket.serviceType || 'Equipment Diagnostics & Repair'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Shield size={13} />
                          {ticket.serviceCategory || 'Standard Requisition'}
                        </div>
                      </div>

                      {/* Assigned Hub & Tech */}
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                          Assigned Hub & Engineer
                        </div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a' }}>
                          {ticket.hub || 'Bangalore Central Hub'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>
                          Tech: <strong>{ticket.assignedTo || 'Unassigned'}</strong>
                        </div>
                      </div>

                    </div>

                    {/* Breakdown Notes / Issue Description */}
                    <div style={{ backgroundColor: '#f8fafc', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '0.25rem', textTransform: 'uppercase' }}>
                        Customer Problem Statement:
                      </div>
                      <p style={{ margin: 0, fontSize: '0.88rem', color: '#334155', lineHeight: 1.5 }}>
                        {ticket.description || ticket.problemDescription || 'Comprehensive inspection, troubleshooting and repair required on-site.'}
                      </p>
                    </div>

                    {/* Customer Defect Photos (if attached) */}
                    {ticket.photos && ticket.photos.length > 0 && (
                      <div style={{ marginBottom: '1.25rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Camera size={14} /> Site Defect Photos ({ticket.photos.length}):
                        </div>
                        <div style={{ display: 'flex', gap: '0.65rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
                          {ticket.photos.map((pUrl, pIdx) => (
                            <button
                              key={pIdx}
                              onClick={() => setActivePhoto(pUrl)}
                              style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '8px',
                                overflow: 'hidden',
                                border: '1.5px solid #cbd5e1',
                                padding: 0,
                                background: '#f1f5f9',
                                cursor: 'pointer',
                                flexShrink: 0
                              }}
                            >
                              <img src={pUrl} alt="Defect" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Completion Remarks (if resolved) */}
                    {ticket.resolutionRemarks && (
                      <div style={{ backgroundColor: '#ecfdf5', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #a7f3d0', marginBottom: '1.25rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#065f46', marginBottom: '0.25rem' }}>
                          Resolution Remarks Logged:
                        </div>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#047857' }}>
                          {ticket.resolutionRemarks}
                        </p>
                        {ticket.sparePartsUsed && (
                          <div style={{ fontSize: '0.78rem', color: '#065f46', marginTop: '0.35rem' }}>
                            <strong>Parts Used:</strong> {ticket.sparePartsUsed}
                          </div>
                        )}
                      </div>
                    )}

                    {/* ACTION BUTTONS BAR */}
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid #f1f5f9'
                    }}>

                      {/* Left: Communication & Navigation Links */}
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {ticket.phone && (
                          <a
                            href={`tel:${ticket.phone}`}
                            style={{
                              backgroundColor: '#f1f5f9',
                              color: '#0f172a',
                              padding: '0.55rem 0.85rem',
                              borderRadius: '8px',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              border: '1px solid #cbd5e1'
                            }}
                          >
                            <Phone size={14} style={{ color: '#0d5c3b' }} />
                            Call Client ({ticket.phone})
                          </a>
                        )}

                        {ticket.gpsUrl ? (
                          <a
                            href={ticket.gpsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              backgroundColor: '#e8f5ee',
                              color: '#0d5c3b',
                              padding: '0.55rem 0.85rem',
                              borderRadius: '8px',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              border: '1px solid #bbf7d0'
                            }}
                          >
                            <Navigation size={14} />
                            Open GPS Location <ExternalLink size={12} />
                          </a>
                        ) : (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((ticket.address || ticket.city || 'Karnataka') + ' India')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              backgroundColor: '#f8fafc',
                              color: '#475569',
                              padding: '0.55rem 0.85rem',
                              borderRadius: '8px',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              border: '1px solid #cbd5e1'
                            }}
                          >
                            <MapPin size={14} />
                            Search Address on Maps
                          </a>
                        )}
                      </div>

                      {/* Right: Job Progress Actions */}
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {!isCompleted && !isInProgress && (
                          <button
                            onClick={() => handleUpdateStatus(ticketKey, 'In-Progress')}
                            style={{
                              backgroundColor: '#0284c7',
                              color: '#ffffff',
                              border: 'none',
                              padding: '0.6rem 1.15rem',
                              borderRadius: '8px',
                              fontSize: '0.85rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem'
                            }}
                          >
                            <Wrench size={14} />
                            Arrived / Start Job
                          </button>
                        )}

                        {!isCompleted && (
                          <button
                            onClick={() => setClosingTicket(ticket)}
                            style={{
                              backgroundColor: '#0d5c3b',
                              color: '#ffffff',
                              border: 'none',
                              padding: '0.6rem 1.15rem',
                              borderRadius: '8px',
                              fontSize: '0.85rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem'
                            }}
                          >
                            <CheckCircle2 size={15} />
                            Complete & Close Job
                          </button>
                        )}

                        {isCompleted && (
                          <span style={{ fontSize: '0.82rem', color: '#16a34a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <CheckCircle2 size={16} /> Job Closed & Verified
                          </span>
                        )}
                      </div>

                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </section>

      {/* 4. JOB COMPLETION & RESOLUTION MODAL */}
      {closingTicket && (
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
            maxWidth: '520px',
            width: '100%',
            padding: '2rem',
            position: 'relative',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <button
              onClick={() => setClosingTicket(null)}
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

            <div style={{ marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0d5c3b', textTransform: 'uppercase' }}>
                JOB SIGN-OFF & CLOSURE
              </span>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0.2rem 0' }}>
                Complete Work Order: {closingTicket.ticketId}
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                Client: <strong>{closingTicket.clientName}</strong> ({closingTicket.serviceType})
              </p>
            </div>

            <form onSubmit={handleCompleteJob} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                  Action Taken / Resolution Summary *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Diagnosed video loss on Ch 3. Replaced 12V 2A power adapter and recrimped BNC connector. All 8 cameras tested OK on local monitor and app."
                  value={resolutionData.actionTaken}
                  onChange={(e) => setResolutionData({ ...resolutionData, actionTaken: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                  Spare Parts Consumed / Installed (if any)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1x 12V SMPS Adapter, 2x BNC Connectors, 5m Cat6"
                  value={resolutionData.spareParts}
                  onChange={(e) => setResolutionData({ ...resolutionData, spareParts: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '0.88rem' }}
                />
              </div>

              <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  id="clientAcknowledge"
                  checked={resolutionData.customerSigned}
                  onChange={(e) => setResolutionData({ ...resolutionData, customerSigned: e.target.checked })}
                  style={{ cursor: 'pointer' }}
                />
                <label htmlFor="clientAcknowledge" style={{ fontSize: '0.82rem', color: '#334155', cursor: 'pointer' }}>
                  Customer tested and verified on-site satisfactory operation.
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  backgroundColor: '#0d5c3b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.85rem',
                  fontSize: '0.92rem',
                  fontWeight: 700,
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  marginTop: '0.5rem'
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Submitting Closure...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} /> Confirm Job Completion
                  </>
                )}
              </button>

            </form>

          </div>
        </div>
      )}

      {/* 5. PHOTO FULL VIEW POPUP */}
      {activePhoto && (
        <div
          onClick={() => setActivePhoto(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '1rem'
          }}
        >
          <div style={{ position: 'relative', maxWidth: '800px', maxHeight: '85vh' }}>
            <img src={activePhoto} alt="Site Defect" style={{ width: '100%', height: 'auto', maxHeight: '85vh', borderRadius: '8px', objectFit: 'contain' }} />
            <button
              onClick={() => setActivePhoto(null)}
              style={{
                position: 'absolute',
                top: '-15px',
                right: '-15px',
                background: '#ffffff',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

    </main>
  );
}

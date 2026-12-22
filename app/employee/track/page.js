'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function TrackApplicationPage() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`/api/employee/applications?query=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'No record found.');
      setResult(data.application);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved & Onboarded':
        return <span className="badge bg-success fs-6 py-2 px-3"><CheckCircle size={16} className="me-1" /> Approved &amp; Onboarded</span>;
      case 'Interview Scheduled':
        return <span className="badge bg-warning text-dark fs-6 py-2 px-3"><Clock size={16} className="me-1" /> Interview Scheduled</span>;
      case 'Rejected':
        return <span className="badge bg-danger fs-6 py-2 px-3"><XCircle size={16} className="me-1" /> Application Rejected</span>;
      default:
        return <span className="badge bg-info text-dark fs-6 py-2 px-3"><AlertCircle size={16} className="me-1" /> Under Review</span>;
    }
  };

  return (
    <div className="py-5 bg-light min-vh-100">
      <div className="container" style={{ maxWidth: '680px' }}>
        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
          <div className="text-center mb-4">
            <h1 className="h3 fw-bold text-dark">Track Application Status</h1>
            <p className="text-muted small">Enter your Application Reference ID (e.g. BLT-EMP-XXXXXX), Registered Email, or Phone.</p>
          </div>

          <form onSubmit={handleSearch} className="mb-4">
            <div className="input-group input-group-lg">
              <input
                type="text"
                className="form-control"
                placeholder="e.g. BLT-EMP-202401 or your email"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                required
              />
              <button type="submit" disabled={loading} className="btn btn-success px-4" style={{ backgroundColor: '#0d5c3b' }}>
                <Search size={20} />
              </button>
            </div>
          </form>

          {error && <div className="alert alert-warning text-center">{error}</div>}

          {result && (
            <div className="border rounded-4 p-4 bg-light">
              <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
                <div>
                  <h2 className="h5 fw-bold text-dark mb-1">{result.fullName}</h2>
                  <span className="text-muted small">Applied for: <strong>{result.roleApplied}</strong> ({result.city})</span>
                </div>
                {getStatusBadge(result.status)}
              </div>

              <div className="p-3 bg-white rounded-3 border mb-3">
                <p className="small text-muted mb-1 fw-semibold">HR Status &amp; Instructions:</p>
                <p className="mb-0 text-dark small">{result.interviewNotes || 'Your application is currently under screening review.'}</p>
              </div>

              {result.status === 'Approved & Onboarded' && (
                <div className="text-center mt-3">
                  <Link href="/employee/login" className="btn btn-success rounded-pill px-4" style={{ backgroundColor: '#0d5c3b' }}>
                    Proceed to Employee Login
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

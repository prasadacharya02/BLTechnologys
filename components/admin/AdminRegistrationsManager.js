'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, RefreshCw, ShieldX } from 'lucide-react';

const PAGE_SIZE = 20;

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

export default function AdminRegistrationsManager() {
  const [registrations, setRegistrations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: PAGE_SIZE, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadRegistrations = useCallback(async (page) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/registrations?page=${page}&limit=${PAGE_SIZE}`, {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not load registrations.');
      setRegistrations(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination || { page, pageSize: PAGE_SIZE, total: 0, totalPages: 1 });
    } catch (loadError) {
      setError(loadError.message || 'Could not load registrations.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRegistrations(pagination.page);
  }, [loadRegistrations, pagination.page]);

  async function review(registration, decision) {
    if (decision === 'reject' && typeof window !== 'undefined' && !window.confirm(`Reject the ${registration.role} request for ${registration.email}?`)) return;
    setBusyId(registration.id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/registrations/${encodeURIComponent(registration.id)}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not update this registration.');
      setNotice(`${registration.role === 'client' ? 'Client' : 'Partner'} request ${decision === 'approve' ? 'approved' : 'rejected'}.`);
      await loadRegistrations(pagination.page);
    } catch (reviewError) {
      setError(reviewError.message || 'Could not update this registration.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <section className="admin-registration-panel" aria-labelledby="pending-registrations-title">
      <div className="admin-panel-heading">
        <div>
          <h2 id="pending-registrations-title">Pending requests</h2>
          <p>Review the name, email and requested role before approving access.</p>
        </div>
        <button className="admin-icon-button" type="button" onClick={() => loadRegistrations(pagination.page)} disabled={isLoading} aria-label="Refresh registrations">
          <RefreshCw size={17} aria-hidden="true" className={isLoading ? 'admin-spin' : ''} />
        </button>
      </div>
      {error ? <p className="admin-inline-error" role="alert">{error}</p> : null}
      {notice ? <p className="admin-success-notice" role="status">{notice}</p> : null}
      {isLoading ? (
        <div className="admin-loading-state" role="status">Loading pending requests…</div>
      ) : registrations.length === 0 ? (
        <div className="admin-empty-state">
          <div className="admin-empty-state__icon"><Check size={22} aria-hidden="true" /></div>
          <h3>No pending registrations</h3>
          <p>New client and partner requests will appear here for review.</p>
        </div>
      ) : (
        <>
          <div className="admin-registration-list">
            {registrations.map((registration) => (
              <article className="admin-registration-card" key={registration.id}>
                <div className="admin-registration-card__identity">
                  <h3>{registration.fullName}</h3>
                  <a href={`mailto:${registration.email}`}>{registration.email}</a>
                </div>
                <div className="admin-registration-card__meta">
                  <span className={`admin-role-pill admin-role-pill--${registration.role}`}>{registration.role}</span>
                  <time dateTime={registration.createdAt}>{formatDate(registration.createdAt)}</time>
                </div>
                <div className="admin-registration-card__actions" aria-label={`Review ${registration.role} registration`}>
                  <button type="button" className="admin-review-button admin-review-button--approve" onClick={() => review(registration, 'approve')} disabled={Boolean(busyId)}>
                    <Check size={16} aria-hidden="true" /> {busyId === registration.id ? 'Saving…' : 'Approve'}
                  </button>
                  <button type="button" className="admin-review-button admin-review-button--reject" onClick={() => review(registration, 'reject')} disabled={Boolean(busyId)}>
                    <ShieldX size={16} aria-hidden="true" /> Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="admin-pagination" aria-label="Registration pages">
            <span>{pagination.total} pending {pagination.total === 1 ? 'request' : 'requests'}</span>
            <div>
              <button type="button" onClick={() => setPagination((current) => ({ ...current, page: Math.max(1, current.page - 1) }))} disabled={pagination.page <= 1 || isLoading} aria-label="Previous page">
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
              <span>Page {pagination.page} of {pagination.totalPages}</span>
              <button type="button" onClick={() => setPagination((current) => ({ ...current, page: Math.min(current.totalPages, current.page + 1) }))} disabled={pagination.page >= pagination.totalPages || isLoading} aria-label="Next page">
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

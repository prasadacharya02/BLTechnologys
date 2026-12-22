'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CalendarDays, ChevronLeft, ChevronRight, FilterX, Search } from 'lucide-react';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function encodeSearchHeader(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function LoadingRows() {
  return (
    <div className="admin-skeleton admin-skeleton--rows" aria-label="Loading enquiries" aria-busy="true">
      {[0, 1, 2, 3, 4].map((row) => <span className="admin-skeleton-row" key={row} />)}
    </div>
  );
}

export default function AdminEnquiriesManager() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('all');
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit), status });
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return params.toString();
  }, [page, limit, status, from, to]);

  const loadEnquiries = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/enquiries?${query}`, {
        cache: 'no-store',
        credentials: 'same-origin',
        headers: search ? { 'x-admin-search': encodeSearchHeader(search) } : {},
        signal,
      });
      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || 'Enquiries are unavailable.');
      setPayload(body);
    } catch (requestError) {
      if (requestError.name !== 'AbortError') setError(requestError.message || 'Enquiries are unavailable.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [query, router, search]);

  useEffect(() => {
    const controller = new AbortController();
    loadEnquiries(controller.signal);
    return () => controller.abort();
  }, [loadEnquiries, retryKey]);

  function clearFilters() {
    setSearchInput('');
    setSearch('');
    setFrom('');
    setTo('');
    setStatus('all');
    setPage(1);
  }

  const rows = payload?.data || [];
  const pagination = payload?.pagination || { page, limit, total: 0, totalPages: 0, hasPrevious: false, hasNext: false };

  return (
    <section className="admin-enquiries-page" aria-label="Enquiry management">
      <div className="admin-filter-panel">
        <label className="admin-search-field" htmlFor="enquiry-search">
          <Search size={18} aria-hidden="true" />
          <input
            id="enquiry-search"
            type="search"
            placeholder="Search name, email, phone or message"
            maxLength={100}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </label>

        <label className="admin-select-field" htmlFor="enquiry-status">
          <span>Status</span>
          <select id="enquiry-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </label>

        <label className="admin-date-field" htmlFor="enquiry-from">
          <span>From</span>
          <span className="admin-date-input"><CalendarDays size={16} aria-hidden="true" /><input id="enquiry-from" type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} /></span>
        </label>
        <label className="admin-date-field" htmlFor="enquiry-to">
          <span>To</span>
          <span className="admin-date-input"><CalendarDays size={16} aria-hidden="true" /><input id="enquiry-to" type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} /></span>
        </label>

        <button className="admin-clear-filters" type="button" onClick={clearFilters} aria-label="Clear all filters">
          <FilterX size={17} aria-hidden="true" /><span>Clear</span>
        </button>
      </div>

      <div className="admin-list-toolbar">
        <p>{loading && !payload ? 'Loading enquiries…' : `${pagination.total} ${pagination.total === 1 ? 'enquiry' : 'enquiries'}`}</p>
        <label className="admin-page-size" htmlFor="enquiry-page-size">
          <span>Rows</span>
          <select id="enquiry-page-size" value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(1); }}>
            <option value={10}>10</option><option value={25}>25</option><option value={50}>50</option>
          </select>
        </label>
      </div>

      {error ? (
        <div className="admin-panel admin-error-panel" role="alert">
          <h2>Could not load enquiries</h2>
          <p>{error}</p>
          <button className="btn-bl btn-bl--outline" type="button" onClick={() => setRetryKey((key) => key + 1)}>Try again</button>
        </div>
      ) : loading && !payload ? (
        <div className="admin-panel"><LoadingRows /></div>
      ) : rows.length === 0 ? (
        <div className="admin-panel admin-empty-state">
          <div className="admin-empty-icon"><Search size={24} aria-hidden="true" /></div>
          <h2>No enquiries found</h2>
          <p>{search || from || to || status !== 'all' ? 'Try changing or clearing your filters.' : 'New website enquiries will appear here.'}</p>
          {search || from || to || status !== 'all' ? <button type="button" className="btn-bl btn-bl--outline" onClick={clearFilters}>Clear filters</button> : null}
        </div>
      ) : (
        <div className="admin-panel admin-list-panel">
          {error ? <p className="admin-inline-error" role="alert">{error}</p> : null}
          <div className="admin-table-wrap">
            <table className="admin-table admin-enquiries-table">
              <thead>
                <tr>
                  <th scope="col">Customer</th>
                  <th scope="col">Service</th>
                  <th scope="col">Message preview</th>
                  <th scope="col">Received</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="visually-hidden">Open enquiry</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>
                      <Link className="admin-customer-link" href={`/admin/enquiries/${enquiry.id}`}>{enquiry.name || 'Unnamed contact'}</Link>
                      <span className="admin-cell-secondary">{enquiry.email || 'No email supplied'}</span>
                      <span className="admin-cell-secondary">{enquiry.phone || 'No phone supplied'}</span>
                    </td>
                    <td>{enquiry.service || '—'}</td>
                    <td className="admin-message-preview">{enquiry.messagePreview || 'No message supplied'}</td>
                    <td className="admin-date-cell">{formatDate(enquiry.createdAt)}</td>
                    <td><span className={`admin-status-badge admin-status-badge--${enquiry.status}`}>{enquiry.status === 'reviewed' ? 'Reviewed' : 'New'}</span></td>
                    <td><Link className="admin-row-arrow" href={`/admin/enquiries/${enquiry.id}`} aria-label={`Open ${enquiry.name || 'enquiry'}`}><ChevronRight size={18} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination.totalPages > 1 ? (
        <nav className="admin-pagination" aria-label="Enquiry pages">
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <div>
            <button type="button" aria-label="Previous page" disabled={!pagination.hasPrevious || loading} onClick={() => setPage((value) => Math.max(1, value - 1))}>
              <ChevronLeft size={18} aria-hidden="true" /> Previous
            </button>
            <button type="button" aria-label="Next page" disabled={!pagination.hasNext || loading} onClick={() => setPage((value) => value + 1)}>
              Next <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </nav>
      ) : null}
    </section>
  );
}

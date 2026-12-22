
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  Trash2,
  Map,
  Package,
  Boxes,
  Hash,
  Tag,
} from 'lucide-react';

function formatDate(value) {
  if (!value) return '—';

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'full',
        timeStyle: 'short',
      }).format(date);
}

function DetailSkeleton() {
  return (
    <div
      className="admin-panel admin-detail-skeleton"
      aria-label="Loading enquiry details"
      aria-busy="true"
    >
      <div className="admin-skeleton admin-skeleton--detail-title" />
      <div className="admin-skeleton admin-skeleton--detail-block" />
      <div className="admin-skeleton admin-skeleton--detail-block" />
    </div>
  );
}

function safeMapUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';

  try {
    const url = new URL(value);

    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function displaySelection(selected, custom) {
  if (selected === 'Other / Custom') {
    return custom || 'Custom value not provided';
  }

  return selected || 'Not provided';
}

function ProductRequirements({ selection }) {
  if (!selection) {
    return (
      <section
        className="admin-detail-section admin-product-section"
        aria-labelledby="product-requirements-title"
      >
        <p className="admin-eyebrow">PRODUCT REQUIREMENTS</p>
        <h3 id="product-requirements-title">
          <Package size={18} aria-hidden="true" />
          Product selection
        </h3>
        <p>
          Product details were not recorded with this enquiry.
        </p>
      </section>
    );
  }

  return (
    <section
      className="admin-detail-section admin-product-section"
      aria-labelledby="product-requirements-title"
    >
      <p className="admin-eyebrow">PRODUCT REQUIREMENTS</p>
      <h3 id="product-requirements-title">
        <Package size={18} aria-hidden="true" />
        Selected product details
      </h3>

      <dl className="admin-contact-dl">
        <div>
          <dt>
            <Tag size={16} aria-hidden="true" />
            Brand
          </dt>
          <dd>
            {displaySelection(
              selection.brand,
              selection.customBrand
            )}
          </dd>
        </div>

        <div>
          <dt>
            <Boxes size={16} aria-hidden="true" />
            Product type
          </dt>
          <dd>
            {displaySelection(
              selection.productType,
              selection.customProductType
            )}
          </dd>
        </div>

        <div>
          <dt>
            <Hash size={16} aria-hidden="true" />
            Model
          </dt>
          <dd>
            {displaySelection(
              selection.model,
              selection.customModel
            )}
          </dd>
        </div>

        <div>
          <dt>Quantity</dt>
          <dd>
            {Number.isSafeInteger(selection.quantity)
              ? selection.quantity
              : 'Not provided'}
          </dd>
        </div>
      </dl>
    </section>
  );
}

export default function AdminEnquiryDetail({ id }) {
  const router = useRouter();

  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const cancelButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const deletingRef = useRef(deleting);

  deletingRef.current = deleting;

  const loadEnquiry = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    setNotFound(false);

    try {
      const response = await fetch(
        `/api/admin/enquiries/${encodeURIComponent(id)}`,
        {
          cache: 'no-store',
          credentials: 'same-origin',
          signal,
        }
      );

      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }

      const body = await response.json().catch(() => ({}));

      if (response.status === 404) {
        setNotFound(true);
        return;
      }

      if (!response.ok) {
        throw new Error(
          body.error || 'Enquiry details are unavailable.'
        );
      }

      setEnquiry(body.data);
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(
          requestError.message || 'Enquiry details are unavailable.'
        );
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    const controller = new AbortController();

    loadEnquiry(controller.signal);

    return () => controller.abort();
  }, [loadEnquiry]);

  useEffect(() => {
    if (!confirmDelete) return undefined;

    const previousFocus = document.activeElement;
    cancelButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !deletingRef.current) {
        setConfirmDelete(false);
        return;
      }

      if (event.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled])'
        );

        if (!focusable?.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [confirmDelete]);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError('');

    try {
      const response = await fetch(
        `/api/admin/enquiries/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          credentials: 'same-origin',
        }
      );

      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          body.error || 'The enquiry could not be deleted.'
        );
      }

      router.replace('/admin/enquiries');
      router.refresh();
    } catch (requestError) {
      setDeleteError(
        requestError.message || 'The enquiry could not be deleted.'
      );
    } finally {
      setDeleting(false);
    }
  }

  if (loading && !enquiry && !error && !notFound) {
    return <DetailSkeleton />;
  }

  if (notFound) {
    return (
      <section className="admin-panel admin-empty-state">
        <div className="admin-empty-icon">
          <ShieldAlert size={24} aria-hidden="true" />
        </div>

        <h2>Enquiry not found</h2>
        <p>It may have been removed or the link may be invalid.</p>

        <Link
          className="btn-bl btn-bl--outline"
          href="/admin/enquiries"
        >
          <ArrowLeft size={16} /> Back to enquiries
        </Link>
      </section>
    );
  }

  if (error && !enquiry) {
    return (
      <section className="admin-panel admin-error-panel" role="alert">
        <h2>Could not load this enquiry</h2>
        <p>{error}</p>

        <Link
          className="btn-bl btn-bl--outline"
          href="/admin/enquiries"
        >
          <ArrowLeft size={16} /> Back to enquiries
        </Link>
      </section>
    );
  }

  if (!enquiry) return null;

  const location = enquiry.location || {};
  const mapUrl = safeMapUrl(location.mapLink);

  return (
    <div className="admin-detail-page">
      <Link className="admin-back-link" href="/admin/enquiries">
        <ArrowLeft size={17} aria-hidden="true" />
        Back to enquiries
      </Link>

      {error ? (
        <p className="admin-inline-error" role="alert">
          {error}
        </p>
      ) : null}

      <article className="admin-panel admin-detail-card">
        <div className="admin-detail-heading">
          <div>
            <span
              className={`admin-status-badge admin-status-badge--${enquiry.status}`}
            >
              {enquiry.status === 'reviewed'
                ? 'Reviewed'
                : 'New enquiry'}
            </span>

            <h2>{enquiry.name || 'Unnamed contact'}</h2>

            <p className="admin-detail-date">
              <CalendarDays size={16} aria-hidden="true" />
              Received {formatDate(enquiry.createdAt)}
            </p>
          </div>

          <button
            className="admin-danger-button"
            type="button"
            onClick={() => {
              setDeleteError('');
              setConfirmDelete(true);
            }}
          >
            <Trash2 size={17} aria-hidden="true" />
            Delete enquiry
          </button>
        </div>

        <div className="admin-detail-grid">
          <section
            className="admin-detail-section"
            aria-labelledby="contact-information-title"
          >
            <p className="admin-eyebrow">CONTACT INFORMATION</p>
            <h3 id="contact-information-title">Contact details</h3>

            <dl className="admin-contact-dl">
              <div>
                <dt>
                  <Mail size={16} aria-hidden="true" />
                  Email
                </dt>
                <dd>
                  {enquiry.email ? (
                    <a href={`mailto:${enquiry.email}`}>
                      {enquiry.email}
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </dd>
              </div>

              <div>
                <dt>
                  <Phone size={16} aria-hidden="true" />
                  Phone
                </dt>
                <dd>
                  {enquiry.phone ? (
                    <a href={`tel:${enquiry.phone}`}>
                      {enquiry.phone}
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </dd>
              </div>

              <div>
                <dt>Service</dt>
                <dd>{enquiry.service || 'Not specified'}</dd>
              </div>
            </dl>
          </section>

          <ProductRequirements selection={enquiry.productSelection} />

          <section
            className="admin-detail-section"
            aria-labelledby="service-location-title"
          >
            <p className="admin-eyebrow">SERVICE LOCATION</p>

            <h3 id="service-location-title">
              <MapPin size={18} aria-hidden="true" />
              Customer address
            </h3>

            {location.address || location.area || location.city ? (
              <dl className="admin-contact-dl">
                <div>
                  <dt>Area / Locality</dt>
                  <dd>{location.area || 'Not provided'}</dd>
                </div>

                <div>
                  <dt>City</dt>
                  <dd>{location.city || 'Not provided'}</dd>
                </div>

                <div>
                  <dt>State</dt>
                  <dd>{location.state || 'Not provided'}</dd>
                </div>

                <div>
                  <dt>Full address</dt>
                  <dd>{location.address || 'Not provided'}</dd>
                </div>

                {mapUrl ? (
                  <div>
                    <dt>Map location</dt>
                    <dd>
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Map size={15} aria-hidden="true" />
                        Open in Google Maps
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <p>Location was not provided with this enquiry.</p>
            )}
          </section>

          <section
            className="admin-detail-section admin-message-section"
            aria-labelledby="enquiry-message-title"
          >
            <p className="admin-eyebrow">MESSAGE</p>
            <h3 id="enquiry-message-title">Enquiry details</h3>

            <div className="admin-message-body">
              {enquiry.message || 'No message provided.'}
            </div>
          </section>
        </div>
      </article>

      {confirmDelete ? (
        <div className="admin-modal-backdrop" role="presentation">
          <section
            ref={dialogRef}
            className="admin-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
          >
            <span className="admin-confirm-icon">
              <Trash2 size={22} aria-hidden="true" />
            </span>

            <h2 id="delete-dialog-title">
              Delete this enquiry?
            </h2>

            <p id="delete-dialog-description">
              This permanently removes the enquiry from the database.
              This action cannot be undone.
            </p>

            {deleteError ? (
              <p className="admin-form-error" role="alert">
                {deleteError}
              </p>
            ) : null}

            <div className="admin-confirm-actions">
              <button
                ref={cancelButtonRef}
                className="btn-bl btn-bl--outline"
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>

              <button
                className="btn-bl btn-bl--danger"
                type="button"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? (
                  <LoaderCircle
                    className="admin-spin"
                    size={17}
                    aria-hidden="true"
                  />
                ) : (
                  <Trash2 size={17} aria-hidden="true" />
                )}

                {deleting ? 'Deleting…' : 'Delete enquiry'}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

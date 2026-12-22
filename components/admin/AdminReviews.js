
'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Star, Trash2, Check, X } from 'lucide-react';

const FILTERS = ['all', 'pending', 'approved', 'rejected'];

const STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

function formatDate(value) {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(date);
}

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadReviews = useCallback(async (signal) => {
    setLoading(true);
    setError('');

    try {
      const query = filter === 'all' ? '' : `?status=${filter}`;

      const response = await fetch(`/api/admin/reviews${query}`, {
        cache: 'no-store',
        credentials: 'same-origin',
        signal,
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Reviews could not be loaded.');
      }

      if (!Array.isArray(result.data)) {
        throw new Error('The review response was invalid.');
      }

      setReviews(result.data);
      setStats(result.stats || {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
      });
    } catch (fetchError) {
      if (fetchError.name !== 'AbortError') {
        setError(fetchError.message || 'Reviews could not be loaded.');
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    const controller = new AbortController();
    loadReviews(controller.signal);

    return () => controller.abort();
  }, [loadReviews, reloadKey]);

  async function updateReview(id, status) {
    setActionId(id);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Review status could not be updated.');
      }

      setMessage(result.message || 'Review status updated.');
      setReloadKey((key) => key + 1);
    } catch (updateError) {
      setError(updateError.message || 'Review status could not be updated.');
    } finally {
      setActionId('');
    }
  }

  async function deleteReview(id) {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this review?'
    );

    if (!confirmed) return;

    setActionId(id);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Review could not be deleted.');
      }

      setMessage(result.message || 'Review deleted successfully.');
      setReloadKey((key) => key + 1);
    } catch (deleteError) {
      setError(deleteError.message || 'Review could not be deleted.');
    } finally {
      setActionId('');
    }
  }

  return (
    <div className="admin-reviews">
      <div className="admin-reviews-stats">
        {[
          ['Total reviews', stats.total],
          ['Pending', stats.pending],
          ['Approved', stats.approved],
          ['Rejected', stats.rejected],
        ].map(([label, value]) => (
          <div className="admin-panel admin-review-stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="admin-panel">
        <div className="admin-reviews-toolbar">
          <div>
            <h2>Client reviews</h2>
            <p>Review and manage feedback submitted by clients.</p>
          </div>

          <button
            className="admin-button admin-button--secondary"
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading || Boolean(actionId)}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        <div className="admin-reviews-filters" aria-label="Filter reviews">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? 'is-active' : ''}
              onClick={() => setFilter(item)}
              disabled={Boolean(actionId)}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        {message ? (
          <p className="admin-reviews-message" role="status">{message}</p>
        ) : null}

        {error ? (
          <p className="admin-reviews-error" role="alert">{error}</p>
        ) : null}

        {loading ? (
          <p className="admin-reviews-empty" role="status">Loading reviews…</p>
        ) : null}

        {!loading && !error && reviews.length === 0 ? (
          <p className="admin-reviews-empty">No reviews found for this filter.</p>
        ) : null}

        {!loading && reviews.length > 0 ? (
          <div className="admin-reviews-list">
            {reviews.map((review) => (
              <article className="admin-review-card" key={review.id}>
                <div className="admin-review-card__top">
                  <div>
                    <h3>{review.title}</h3>
                    <div className="admin-review-stars" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          size={16}
                          fill={index < review.rating ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <span className={`admin-review-status admin-review-status--${review.status}`}>
                    {STATUS_LABELS[review.status] || 'Pending'}
                  </span>
                </div>

                <p className="admin-review-card__comment">{review.comment}</p>

                <div className="admin-review-card__meta">
                  <span><strong>Client:</strong> {review.clientName}</span>
                  <span><strong>Email:</strong> {review.clientEmail}</span>
                  <span><strong>Date:</strong> {formatDate(review.createdAt)}</span>
                </div>

                <div className="admin-review-card__actions">
                  {review.status !== 'approved' ? (
                    <button
                      type="button"
                      className="admin-review-button admin-review-button--approve"
                      onClick={() => updateReview(review.id, 'approved')}
                      disabled={Boolean(actionId)}
                    >
                      <Check size={15} /> Approve
                    </button>
                  ) : null}

                  {review.status !== 'rejected' ? (
                    <button
                      type="button"
                      className="admin-review-button admin-review-button--reject"
                      onClick={() => updateReview(review.id, 'rejected')}
                      disabled={Boolean(actionId)}
                    >
                      <X size={15} /> Reject
                    </button>
                  ) : null}

                  <button
                    type="button"
                    className="admin-review-button admin-review-button--delete"
                    onClick={() => deleteReview(review.id)}
                    disabled={Boolean(actionId)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

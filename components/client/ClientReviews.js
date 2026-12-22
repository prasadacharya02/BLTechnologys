
'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Send, Star } from 'lucide-react';

function formatDate(value) {
  if (!value) return 'Date not available';

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? 'Date not available'
    : new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(date);
}

const STATUS_LABELS = {
  pending: 'Pending approval',
  approved: 'Approved',
  rejected: 'Not approved',
};

export default function ClientReviews() {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadReviews = useCallback(async (signal) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/client/reviews', {
        cache: 'no-store',
        credentials: 'same-origin',
        signal,
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Your reviews could not be loaded.');
      }

      if (!Array.isArray(result.data)) {
        throw new Error('The review response was invalid.');
      }

      setReviews(result.data);
    } catch (fetchError) {
      if (fetchError.name !== 'AbortError') {
        setError(fetchError.message || 'Your reviews could not be loaded.');
      }
    } finally {
      if (!signal.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadReviews(controller.signal);

    return () => controller.abort();
  }, [loadReviews, reloadKey]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const cleanTitle = title.trim();
    const cleanComment = comment.trim();

    if (cleanTitle.length < 3 || cleanTitle.length > 100) {
      setError('The review title must be between 3 and 100 characters.');
      return;
    }

    if (cleanComment.length < 10 || cleanComment.length > 1000) {
      setError('The comment must be between 10 and 1000 characters.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/client/reviews', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          title: cleanTitle,
          comment: cleanComment,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.data?.id) {
        throw new Error(result.error || 'Your review could not be submitted.');
      }

      setReviews((current) => [
        result.data,
        ...current.filter((item) => item.id !== result.data.id),
      ].slice(0, 50));

      setRating(5);
      setTitle('');
      setComment('');
      setMessage(result.message || 'Your review was submitted for approval.');
    } catch (submitError) {
      setError(submitError.message || 'Your review could not be submitted. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="client-enquiries-panel client-reviews-panel" aria-labelledby="client-reviews-title">
      <div className="client-enquiries-heading">
        <div>
          <h2 id="client-reviews-title">Share your experience</h2>
          <p>Your feedback helps us improve our services. Reviews appear publicly after admin approval.</p>
        </div>
      </div>

      {error ? (
        <p className="auth-message auth-message--error" role="alert">{error}</p>
      ) : null}

      {message ? (
        <p className="auth-message auth-message--success" role="status">{message}</p>
      ) : null}

      <form className="client-enquiry-form" onSubmit={handleSubmit}>
        <fieldset className="client-review-rating" disabled={isSubmitting}>
          <legend>Overall rating</legend>
          <div className="client-review-star-options">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className="client-review-star"
                onClick={() => setRating(value)}
                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                aria-pressed={rating === value}
              >
                <Star
                  size={27}
                  fill={value <= rating ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
            ))}
            <span>{rating} / 5</span>
          </div>
        </fieldset>

        <label className="auth-field" htmlFor="client-review-title">
          Review title
          <input
            id="client-review-title"
            type="text"
            minLength={3}
            maxLength={100}
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Example: Excellent service and support"
            disabled={isSubmitting}
          />
        </label>

        <label className="auth-field" htmlFor="client-review-comment">
          Your comments
          <textarea
            id="client-review-comment"
            rows={4}
            minLength={10}
            maxLength={1000}
            required
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Tell us about your experience with BL Technologys."
            disabled={isSubmitting}
          />
        </label>

        <p className="auth-hint">
          Your review will remain private until the admin approves it.
        </p>

        <button
          className="btn-bl btn-bl--primary auth-submit"
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          <Send size={17} aria-hidden="true" />
          {isSubmitting ? 'Submitting review…' : 'Submit review'}
        </button>
      </form>

      <div className="client-enquiries-heading client-reviews-list-heading">
        <div>
          <h2>My reviews</h2>
          <p>Check the approval status of your submitted reviews.</p>
        </div>

        <button
          className="btn-bl btn-bl--outline"
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          disabled={isLoading}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {isLoading ? (
        <p className="client-enquiry-empty" role="status">Loading your reviews…</p>
      ) : null}

      {!isLoading && !error && reviews.length === 0 ? (
        <p className="client-enquiry-empty">You haven't submitted any reviews yet.</p>
      ) : null}

      {!isLoading && reviews.length > 0 ? (
        <ul className="client-enquiry-list">
          {reviews.map((review) => (
            <li className="client-enquiry-row client-review-row" key={review.id}>
              <div>
                <span className="client-enquiry-service">{review.title}</span>
                <span className="client-review-rating-display" aria-label={`${review.rating} out of 5 stars`}>
                  {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                </span>
                <p className="client-review-comment">{review.comment}</p>
                <span className="client-enquiry-date">
                  Submitted {formatDate(review.createdAt)}
                </span>
              </div>

              <span className={`client-enquiry-status client-review-status client-review-status--${review.status}`}>
                {STATUS_LABELS[review.status] || 'Pending approval'}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

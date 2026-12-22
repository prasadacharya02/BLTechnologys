
import 'server-only';
import { ObjectId } from 'mongodb';

export const REVIEW_COLLECTION = 'client_reviews';
export const CLIENT_REVIEW_LIMIT = 50;

const ALLOWED_FIELDS = new Set(['rating', 'title', 'comment']);

function cleanText(value) {
  return typeof value === 'string'
    ? value.normalize('NFC')
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : '';
}

export function clientReviewOwnerId(session) {
  if (
    session?.role !== 'client' ||
    typeof session.userId !== 'string' ||
    !/^[a-f\d]{24}$/i.test(session.userId) ||
    !ObjectId.isValid(session.userId)
  ) {
    return null;
  }

  return new ObjectId(session.userId);
}

export async function ensureReviewIndexes(db) {
  const collection = db.collection(REVIEW_COLLECTION);

  await Promise.all([
    collection.createIndex(
      { client_user_id: 1, created_at: -1, _id: -1 },
      { name: 'client_reviews_owner_created' }
    ),
    collection.createIndex(
      { status: 1, created_at: -1, _id: -1 },
      { name: 'client_reviews_status_created' }
    ),
  ]);
}

export function validateClientReviewPayload(body, session) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Please provide valid review details.' };
  }

  if (Object.keys(body).some((key) => !ALLOWED_FIELDS.has(key))) {
    return { ok: false, error: 'The review contains unsupported fields.' };
  }

  if (
    session?.role !== 'client' ||
    !clientReviewOwnerId(session) ||
    typeof session.fullName !== 'string' ||
    typeof session.email !== 'string'
  ) {
    return { ok: false, error: 'A valid Client account is required.' };
  }

  if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
    return { ok: false, error: 'Please select a rating from 1 to 5 stars.' };
  }

  if (typeof body.title !== 'string' || typeof body.comment !== 'string') {
    return { ok: false, error: 'Please enter a review title and comment.' };
  }

  const title = cleanText(body.title);
  const comment = cleanText(body.comment);

  if (title.length < 3 || title.length > 100) {
    return { ok: false, error: 'The review title must be between 3 and 100 characters.' };
  }

  if (comment.length < 10 || comment.length > 1000) {
    return { ok: false, error: 'The comment must be between 10 and 1000 characters.' };
  }

  return {
    ok: true,
    review: {
      rating: body.rating,
      title,
      comment,
    },
  };
}

export function buildClientReviewDocument(validation, session, createdAt = new Date()) {
  const ownerId = clientReviewOwnerId(session);

  if (!validation?.ok || !ownerId) {
    throw new Error('A validated Client review and account are required.');
  }

  return {
    client_user_id: ownerId,
    client_name: cleanText(session.fullName).slice(0, 100),
    client_email: session.email.trim().toLowerCase(),
    rating: validation.review.rating,
    title: validation.review.title,
    comment: validation.review.comment,
    status: 'pending',
    created_at: createdAt,
    updated_at: createdAt,
  };
}

export function serializeClientReview(document) {
  const id = typeof document?._id?.toHexString === 'function'
    ? document._id.toHexString()
    : typeof document?._id === 'string'
      ? document._id
      : '';

  const createdAt = document?.created_at instanceof Date
    ? document.created_at
    : new Date(document?.created_at);

  return {
    id: /^[a-f\d]{24}$/i.test(id) ? id : '',
    rating: Number.isInteger(document?.rating) ? document.rating : 0,
    title: typeof document?.title === 'string' ? document.title : '',
    comment: typeof document?.comment === 'string' ? document.comment : '',
    status: ['pending', 'approved', 'rejected'].includes(document?.status)
      ? document.status
      : 'pending',
    createdAt: Number.isNaN(createdAt.getTime()) ? null : createdAt.toISOString(),
  };
}

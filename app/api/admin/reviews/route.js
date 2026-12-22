
import { getDb } from '../../../../lib/mongodb';
import {
  adminJson,
  logAdminFailure,
  requireAdmin,
} from '../../../../lib/admin-api';
import {
  ensureReviewIndexes,
  REVIEW_COLLECTION,
} from '../../../../lib/reviews';

export const runtime = 'nodejs';

const ADMIN_REVIEW_LIMIT = 100;

function serializeAdminReview(document) {
  const id = typeof document?._id?.toHexString === 'function'
    ? document._id.toHexString()
    : '';

  const createdAt = document?.created_at instanceof Date
    ? document.created_at
    : new Date(document?.created_at);

  return {
    id,
    clientName: typeof document?.client_name === 'string' ? document.client_name : 'Client',
    clientEmail: typeof document?.client_email === 'string' ? document.client_email : '',
    rating: Number.isInteger(document?.rating) ? document.rating : 0,
    title: typeof document?.title === 'string' ? document.title : '',
    comment: typeof document?.comment === 'string' ? document.comment : '',
    status: ['pending', 'approved', 'rejected'].includes(document?.status)
      ? document.status
      : 'pending',
    createdAt: Number.isNaN(createdAt.getTime()) ? null : createdAt.toISOString(),
  };
}

export async function GET(request) {
  const authorization = await requireAdmin(request);
  if (authorization.response) return authorization.response;

  try {
    const db = await getDb();
    await ensureReviewIndexes(db);

    const url = new URL(request.url);
    const requestedStatus = url.searchParams.get('status');
    const allowedStatuses = ['pending', 'approved', 'rejected'];

    const filter = allowedStatuses.includes(requestedStatus)
      ? { status: requestedStatus }
      : {};

    const collection = db.collection(REVIEW_COLLECTION);

    const [documents, total, pending, approved, rejected] = await Promise.all([
      collection.find(filter)
        .sort({ created_at: -1, _id: -1 })
        .limit(ADMIN_REVIEW_LIMIT)
        .toArray(),
      collection.countDocuments(),
      collection.countDocuments({ status: 'pending' }),
      collection.countDocuments({ status: 'approved' }),
      collection.countDocuments({ status: 'rejected' }),
    ]);

    return adminJson({
      data: documents.map(serializeAdminReview),
      stats: { total, pending, approved, rejected },
      limit: ADMIN_REVIEW_LIMIT,
    });
  } catch (error) {
    logAdminFailure('admin-reviews-list', error);
    return adminJson({ error: 'Reviews are temporarily unavailable.' }, 503);
  }
}

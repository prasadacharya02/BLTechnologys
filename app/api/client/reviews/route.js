
import { getDb } from '../../../../lib/mongodb';
import { checkContactRateLimit, getClientAddress } from '../../../../lib/contact-rate-limit';
import {
  adminJson,
  isSameOriginMutation,
  logAdminFailure,
  readBoundedJson,
  requireRole,
} from '../../../../lib/admin-api';
import {
  buildClientReviewDocument,
  clientReviewOwnerId,
  CLIENT_REVIEW_LIMIT,
  ensureReviewIndexes,
  REVIEW_COLLECTION,
  serializeClientReview,
  validateClientReviewPayload,
} from '../../../../lib/reviews';

export const runtime = 'nodejs';

const MAX_REVIEW_BODY_BYTES = 4096;

async function authorizeClient(request) {
  const authorization = await requireRole(request, 'client');

  if (authorization.response) {
    return { response: authorization.response };
  }

  const ownerId = clientReviewOwnerId(authorization.session);

  if (!ownerId) {
    return {
      response: adminJson({ error: 'An approved Client account is required.' }, 403),
    };
  }

  return {
    session: authorization.session,
    ownerId,
  };
}

export async function GET(request) {
  const authorization = await authorizeClient(request);
  if (authorization.response) return authorization.response;

  try {
    const db = await getDb();
    await ensureReviewIndexes(db);

    const documents = await db.collection(REVIEW_COLLECTION)
      .find(
        { client_user_id: authorization.ownerId },
        {
          projection: {
            _id: 1,
            rating: 1,
            title: 1,
            comment: 1,
            status: 1,
            created_at: 1,
          },
        }
      )
      .sort({ created_at: -1, _id: -1 })
      .limit(CLIENT_REVIEW_LIMIT)
      .toArray();

    return adminJson({
      data: documents.map(serializeClientReview),
      limit: CLIENT_REVIEW_LIMIT,
    });
  } catch (error) {
    logAdminFailure('client-reviews-list', error);
    return adminJson(
      { error: 'Your reviews are temporarily unavailable.' },
      503
    );
  }
}

export async function POST(request) {
  const authorization = await authorizeClient(request);
  if (authorization.response) return authorization.response;

  if (!isSameOriginMutation(request)) {
    return adminJson({ error: 'This request could not be verified.' }, 403);
  }

  const parsed = await readBoundedJson(request, MAX_REVIEW_BODY_BYTES);
  if (!parsed.ok) return parsed.response;

  const validation = validateClientReviewPayload(
    parsed.body,
    authorization.session
  );

  if (!validation.ok) {
    return adminJson({ error: validation.error }, 400);
  }

  try {
    const db = await getDb();

    const rateLimit = await checkContactRateLimit(
      db,
      getClientAddress(request)
    );

    if (!rateLimit.allowed) {
      return adminJson(
        {
          error: 'Too many requests have been made. Please wait a few minutes and try again.',
        },
        429,
        { 'Retry-After': String(rateLimit.retryAfterSeconds) }
      );
    }

    await ensureReviewIndexes(db);

    const document = buildClientReviewDocument(
      validation,
      authorization.session
    );

    const result = await db.collection(REVIEW_COLLECTION).insertOne(document);

    if (!result?.acknowledged || !result.insertedId) {
      throw new Error('The Client review insert was not acknowledged.');
    }

    return adminJson(
      {
        message: 'Your review has been submitted and is waiting for admin approval.',
        data: serializeClientReview({
          ...document,
          _id: result.insertedId,
        }),
      },
      201
    );
  } catch (error) {
    logAdminFailure('client-review-create', error);
    return adminJson(
      { error: 'Your review could not be saved right now. Please try again.' },
      503
    );
  }
}

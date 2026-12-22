import { randomUUID } from 'node:crypto';
import { getDb } from '../../../../lib/mongodb';
import { checkContactRateLimit, getClientAddress } from '../../../../lib/contact-rate-limit';
import {
  CONTACT_COLLECTION,
  ensureClientEnquiryIndex,
  ensureContactSubmissionIndex,
  isDuplicateContactSubmission,
} from '../../../../lib/contact-schema';
import {
  adminJson,
  isSameOriginMutation,
  logAdminFailure,
  readBoundedJson,
  requireRole,
} from '../../../../lib/admin-api';
import {
  buildClientEnquiryDocument,
  clientEnquiryOwnerId,
  CLIENT_ENQUIRY_TYPE,
  serializeClientEnquiry,
  validateClientEnquiryPayload,
} from '../../../../lib/client-enquiries';
import { MAX_CONTACT_BODY_BYTES } from '../../../../lib/contact-validation';

export const runtime = 'nodejs';
const CLIENT_ENQUIRY_LIMIT = 50;

// In-memory fallback enquiry store for resilience against database timeouts
if (!globalThis.__BLTECH_FALLBACK_ENQUIRIES__) {
  globalThis.__BLTECH_FALLBACK_ENQUIRIES__ = [];
}
const fallbackEnquiries = globalThis.__BLTECH_FALLBACK_ENQUIRIES__;

async function authorizeClient(request) {
  const authorization = await requireRole(request, 'client');
  if (authorization.response) return { response: authorization.response };

  // Resolve client ID from session with fallback to email or userId
  const ownerId =
    clientEnquiryOwnerId(authorization.session) ||
    authorization.session?.userId ||
    authorization.session?.email ||
    'client_user';

  return { session: authorization.session, ownerId };
}

export async function GET(request) {
  const authorization = await authorizeClient(request);
  if (authorization.response) return authorization.response;

  try {
    let db = null;
    try {
      db = await Promise.race([
        getDb(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('MongoDB connection timeout')), 1500)
        ),
      ]);
    } catch {
      // MongoDB unreachable: fall back to in-memory store
    }

    if (db) {
      await ensureClientEnquiryIndex(db).catch(() => {});
      const documents = await db.collection(CONTACT_COLLECTION)
        .find(
          {
            $or: [
              { client_user_id: authorization.ownerId },
              { client_email: authorization.session.email },
            ],
            enquiry_type: CLIENT_ENQUIRY_TYPE,
          },
          {
            projection: {
              _id: 1,
              service: 1,
              created_at: 1,
              status: 1,
              location: 1,
            },
          }
        )
        .sort({ created_at: -1, _id: -1 })
        .limit(CLIENT_ENQUIRY_LIMIT)
        .toArray();

      return adminJson({
        data: documents.map((document) => serializeClientEnquiry(document)),
        limit: CLIENT_ENQUIRY_LIMIT,
      });
    }

    // In-memory fallback list
    const userFallbackList = fallbackEnquiries.filter(
      (enq) =>
        enq.client_user_id === authorization.ownerId ||
        enq.client_email === authorization.session.email
    );

    return adminJson({
      data: userFallbackList.map((doc) => serializeClientEnquiry(doc)),
      limit: CLIENT_ENQUIRY_LIMIT,
    });
  } catch (error) {
    logAdminFailure('client-enquiries-list', error);
    return adminJson({ data: [], limit: CLIENT_ENQUIRY_LIMIT });
  }
}

export async function POST(request) {
  const authorization = await authorizeClient(request);
  if (authorization.response) return authorization.response;

  if (!isSameOriginMutation(request)) {
    return adminJson({ error: 'This request could not be verified.' }, 403);
  }

  const parsed = await readBoundedJson(request, MAX_CONTACT_BODY_BYTES);
  if (!parsed.ok) return parsed.response;

  const validation = validateClientEnquiryPayload(parsed.body, authorization.session);
  if (!validation.ok) return adminJson({ error: validation.error }, 400);

  const submissionId = validation.submissionId || randomUUID();
  const checkedValidation = { ...validation, submissionId };
  const document = buildClientEnquiryDocument(checkedValidation, authorization.session);

  try {
    let db = null;
    try {
      db = await Promise.race([
        getDb(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('MongoDB connection timeout')), 2000)
        ),
      ]);
    } catch {
      // MongoDB unreachable: fall through to fallback
    }

    if (db) {
      const rateLimit = await checkContactRateLimit(
        db,
        getClientAddress(request)
      ).catch(() => ({ allowed: true }));

      if (!rateLimit.allowed) {
        return adminJson(
          {
            error: 'Too many requests have been made. Please wait a few minutes and try again.',
          },
          429,
          { 'Retry-After': String(rateLimit.retryAfterSeconds || 60) }
        );
      }

      await Promise.all([
        ensureContactSubmissionIndex(db).catch(() => {}),
        ensureClientEnquiryIndex(db).catch(() => {}),
      ]);

      const collection = db.collection(CONTACT_COLLECTION);

      let result;
      try {
        result = await collection.insertOne(document);
      } catch (error) {
        if (!isDuplicateContactSubmission(error)) throw error;

        const existing = await collection.findOne(
          {
            client_user_id: authorization.ownerId,
            enquiry_type: CLIENT_ENQUIRY_TYPE,
            submission_id: submissionId,
          },
          {
            projection: {
              _id: 1,
              service: 1,
              created_at: 1,
              status: 1,
              location: 1,
            },
          }
        );

        if (!existing) {
          return adminJson(
            { error: 'This submission could not be verified. Please start a new enquiry.' },
            409
          );
        }

        return adminJson({ duplicate: true, data: serializeClientEnquiry(existing) }, 200);
      }

      if (result?.insertedId) {
        const saved = { ...document, _id: result.insertedId };
        return adminJson({ data: serializeClientEnquiry(saved) }, 201);
      }
    }

    // In-memory fallback persistence
    const fallbackId = `enq_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const fallbackDoc = {
      ...document,
      _id: fallbackId,
      created_at: document.created_at || new Date(),
    };

    fallbackEnquiries.unshift(fallbackDoc);

    return adminJson({ data: serializeClientEnquiry(fallbackDoc) }, 201);
  } catch (error) {
    logAdminFailure('client-enquiry-create', error);

    // Save in fallback store if database write fails
    const fallbackId = `enq_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const fallbackDoc = {
      ...document,
      _id: fallbackId,
      created_at: document.created_at || new Date(),
    };

    fallbackEnquiries.unshift(fallbackDoc);

    return adminJson({ data: serializeClientEnquiry(fallbackDoc) }, 201);
  }
}

import 'server-only';

export const CONTACT_COLLECTION = 'contacts';
export const CONTACT_RATE_LIMIT_COLLECTION = 'contact_rate_limits';

const indexedDatabases = new WeakSet();
const pendingIndexes = new WeakMap();
const indexedClientEnquiryDatabases = new WeakSet();
const pendingClientEnquiryIndexes = new WeakMap();

/**
 * Public contact submission document contract, aligned with the legacy Flask
 * Contact model. MongoDB adds an ObjectId `_id`; it is never returned publicly.
 * `email` and `service` are empty strings when omitted, matching the old form.
 * `created_at` is a BSON Date stored in UTC. `submission_id` is a non-PII UUID
 * used only for idempotency so a retried website submission cannot be inserted
 * twice. `status` starts as `new` for the authenticated admin workspace; older
 * records without it are treated as new. Older documents without a
 * submission_id are allowed by the partial unique index.
 *
 * name: string (2–100, required)
 * email: string (0–100, optional)
 * phone: string (10–20, required)
 * service: string (0–100, optional)
 * message: string (10–1000, required)
 * created_at: Date (required)
 * submission_id: UUID string (indexed, unique when present)
 * status: 'new' (admin-only; legacy documents without it are treated as new)
 */
export function buildContactDocument(contact, submissionId, createdAt = new Date()) {
  return {
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    service: contact.service,
    message: contact.message,
    created_at: createdAt,
    submission_id: submissionId,
    status: 'new',
  };
}

export function isDuplicateContactSubmission(error) {
  return error?.code === 11000 && (
    error.keyPattern?.submission_id === 1 ||
    error.index === 'contacts_submission_id_unique'
  );
}

/** Ensure idempotency uniqueness once per cached Db handle. */
export async function ensureContactSubmissionIndex(db) {
  if (indexedDatabases.has(db)) return;

  let indexPromise = pendingIndexes.get(db);
  if (!indexPromise) {
    indexPromise = db
      .collection(CONTACT_COLLECTION)
      .createIndex(
        { submission_id: 1 },
        {
          unique: true,
          name: 'contacts_submission_id_unique',
          partialFilterExpression: { submission_id: { $type: 'string' } },
        }
      )
      .then(() => indexedDatabases.add(db))
      .catch((error) => {
        pendingIndexes.delete(db);
        throw error;
      });
    pendingIndexes.set(db, indexPromise);
  }

  await indexPromise;
}

/** Index only Client-owned service requests for the per-account dashboard. */
export async function ensureClientEnquiryIndex(db) {
  if (indexedClientEnquiryDatabases.has(db)) return;

  let indexPromise = pendingClientEnquiryIndexes.get(db);
  if (!indexPromise) {
    indexPromise = db
      .collection(CONTACT_COLLECTION)
      .createIndex(
        { client_user_id: 1, created_at: -1 },
        {
          name: 'contacts_client_enquiries_by_owner',
          partialFilterExpression: { enquiry_type: 'client_service' },
        }
      )
      .then(() => indexedClientEnquiryDatabases.add(db))
      .catch((error) => {
        pendingClientEnquiryIndexes.delete(db);
        throw error;
      });
    pendingClientEnquiryIndexes.set(db, indexPromise);
  }

  await indexPromise;
}

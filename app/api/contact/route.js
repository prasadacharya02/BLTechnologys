import { randomUUID } from 'node:crypto';
import { getDb } from '../../../lib/mongodb';
import { checkContactRateLimit, getClientAddress } from '../../../lib/contact-rate-limit';
import {
  CONTACT_COLLECTION,
  buildContactDocument,
  ensureContactSubmissionIndex,
  isDuplicateContactSubmission,
} from '../../../lib/contact-schema';
import { MAX_CONTACT_BODY_BYTES, validateContactPayload } from '../../../lib/contact-validation';

export const runtime = 'nodejs';

const GENERIC_SUBMISSION_ERROR =
  'We could not send your request right now. Please try again, or call or WhatsApp us directly.';
const RATE_LIMIT_ERROR =
  'Too many requests have been made. Please wait a few minutes and try again, or contact us directly.';

function json(body, status, headers) {
  return Response.json(body, { status, headers });
}

async function readJsonBody(request) {
  const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return { ok: false, status: 415, error: 'Please submit the form using JSON.' };
  }

  const declaredLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_CONTACT_BODY_BYTES) {
    return { ok: false, status: 413, error: 'The request is too large.' };
  }

  if (!request.body) {
    return { ok: false, status: 400, error: 'Please submit a valid JSON object.' };
  }

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_CONTACT_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413, error: 'The request is too large.' };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: 'The request body could not be read.' };
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return { ok: false, status: 400, error: 'Please submit a valid JSON object.' };
  }

  return { ok: true, body };
}

export async function POST(request) {
  const parsed = await readJsonBody(request);
  if (!parsed.ok) return json({ error: parsed.error }, parsed.status);

  const validation = validateContactPayload(parsed.body);
  if (!validation.ok) return json({ error: validation.error }, 400);

  // Return a generic accepted response to automated bots without persisting the
  // payload or revealing that the hidden honeypot was detected. The client
  // reports success only for HTTP 201 or an explicit idempotent duplicate ack.
  if (validation.spam) return new Response(null, { status: 202 });

  try {
    const db = await getDb();
    const rateLimit = await checkContactRateLimit(db, getClientAddress(request));
    if (!rateLimit.allowed) {
      return json(
        { error: RATE_LIMIT_ERROR },
        429,
        { 'Retry-After': String(rateLimit.retryAfterSeconds) }
      );
    }

    await ensureContactSubmissionIndex(db);
    const submissionId = validation.submissionId || randomUUID();
    let writeResult;
    try {
      writeResult = await db
        .collection(CONTACT_COLLECTION)
        .insertOne(buildContactDocument(validation.contact, submissionId));
    } catch (error) {
      if (isDuplicateContactSubmission(error)) {
        return json({ duplicate: true, message: 'We already received this request.' }, 200);
      }
      throw error;
    }

    if (!writeResult?.acknowledged) {
      throw new Error('The enquiry write was not acknowledged.');
    }

    // Never return the saved document, generated ID or submitted enquiry fields.
    return json({ message: 'Your enquiry has been received.' }, 201);
  } catch (error) {
    // Do not log request data, MongoDB URIs, or database error messages.
    console.error('[contact-api] Submission failed.', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
    });
    return json({ error: GENERIC_SUBMISSION_ERROR }, 503);
  }
}

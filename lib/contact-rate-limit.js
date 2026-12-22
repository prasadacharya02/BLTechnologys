import 'server-only';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { CONTACT_RATE_LIMIT_COLLECTION } from './contact-schema';

export const CONTACT_RATE_LIMIT_MAX = 5;
export const CONTACT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_SECRET_MIN_LENGTH = 32;
const indexedDatabases = new WeakSet();
const pendingIndexes = new WeakMap();

function getRateLimitSecret() {
  const secret = process.env.CONTACT_RATE_LIMIT_SECRET;
  if (!secret || secret.length < RATE_LIMIT_SECRET_MIN_LENGTH) {
    throw new Error('CONTACT_RATE_LIMIT_SECRET must be configured with at least 32 characters.');
  }
  return secret;
}

function hashClientAddress(clientAddress, secret) {
  return createHmac('sha256', secret)
    .update(clientAddress || 'unknown')
    .digest('hex');
}

/** Prefer valid client address headers set by the trusted deployment proxy. */
export function getClientAddress(request) {
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp && isIP(realIp)) return realIp;

  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstAddress = forwardedFor.split(',')[0]?.trim();
    if (firstAddress && isIP(firstAddress)) return firstAddress;
  }

  return 'unknown';
}

async function ensureTtlIndex(db, collection) {
  if (indexedDatabases.has(db)) return;

  let indexPromise = pendingIndexes.get(db);
  if (!indexPromise) {
    indexPromise = collection
      .createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: 'contact_rate_limits_expires_at_ttl' }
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

/**
 * Atlas-backed fixed-window limiter. Only an HMAC of the client address is
 * stored (never the raw IP); each window expires automatically through TTL.
 */
export async function checkContactRateLimit(db, clientAddress, now = new Date()) {
  const secret = getRateLimitSecret();
  const windowNumber = Math.floor(now.getTime() / CONTACT_RATE_LIMIT_WINDOW_MS);
  const windowStartMs = windowNumber * CONTACT_RATE_LIMIT_WINDOW_MS;
  const windowEndMs = windowStartMs + CONTACT_RATE_LIMIT_WINDOW_MS;
  const expiresAt = new Date(windowEndMs + CONTACT_RATE_LIMIT_WINDOW_MS);
  const addressHash = hashClientAddress(clientAddress, secret);
  const windowId = `${addressHash}:${windowNumber}`;
  const collection = db.collection(CONTACT_RATE_LIMIT_COLLECTION);

  await ensureTtlIndex(db, collection);
  let counter;
  try {
    counter = await collection.findOneAndUpdate(
      { _id: windowId },
      {
        $inc: { count: 1 },
        $setOnInsert: {
          windowStartedAt: new Date(windowStartMs),
          expiresAt,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );
  } catch (error) {
    // Concurrent first requests can race to upsert the same `_id`. The unique
    // key may reject one upsert; retry it as a normal atomic increment.
    if (error?.code !== 11000) throw error;
    counter = await collection.findOneAndUpdate(
      { _id: windowId },
      { $inc: { count: 1 } },
      { returnDocument: 'after' }
    );
  }

  if (!counter || typeof counter.count !== 'number') {
    throw new Error('The contact rate-limit counter could not be updated.');
  }

  return {
    allowed: counter.count <= CONTACT_RATE_LIMIT_MAX,
    limit: CONTACT_RATE_LIMIT_MAX,
    remaining: Math.max(0, CONTACT_RATE_LIMIT_MAX - counter.count),
    retryAfterSeconds: Math.max(1, Math.ceil((windowEndMs - now.getTime()) / 1000)),
  };
}

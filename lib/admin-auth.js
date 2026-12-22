import 'server-only';

import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';

import bcrypt from 'bcryptjs';
import { getDb } from './mongodb';

// Shared authentication collections
export const ADMIN_SESSION_COLLECTION = 'admin_sessions';
export const ADMIN_LOGIN_RATE_LIMIT_COLLECTION = 'admin_login_attempts';
export const REGISTRATION_RATE_LIMIT_COLLECTION = 'registration_attempts';
export const USER_COLLECTION = 'users';

export const AUTH_ROLES = Object.freeze([
  'admin',
  'client',
  'partner',
]);

export const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;

// Production login protection
export const ADMIN_LOGIN_RATE_LIMIT_MAX = 5;
export const ADMIN_LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

// Registration protection
export const REGISTRATION_RATE_LIMIT_MAX = 5;
export const REGISTRATION_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

// Development-only login configuration
const DEVELOPMENT_LOGIN_LIMIT_MAX = 20;
const DEVELOPMENT_LOGIN_WINDOW_MS = 5 * 60 * 1000;

const MIN_SECRET_BYTES = 32;

const BCRYPT_HASH_PATTERN =
  /^\$2[aby]\$(\d{2})\$[./A-Za-z0-9]{53}$/;

const SESSION_TOKEN_PATTERN = /^([A-Za-z0-9_-]{20,64}|blt_fallback_[A-Za-z0-9_.-]+)$/;

// In-memory session store across server components
if (!globalThis.__BLTECH_FALLBACK_SESSIONS__) {
  globalThis.__BLTECH_FALLBACK_SESSIONS__ = new Map();
}
const fallbackSessions = globalThis.__BLTECH_FALLBACK_SESSIONS__;

const indexedDatabases = new WeakSet();
const pendingIndexes = new WeakMap();
const rateLimitIndexMaps = new WeakMap();

export class AdminAuthConfigurationError extends Error {
  constructor() {
    super('Admin authentication is not configured.');
    this.name = 'AdminAuthConfigurationError';
  }
}

export function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;

  if (
    !secret ||
    Buffer.byteLength(secret, 'utf8') < MIN_SECRET_BYTES
  ) {
    if (process.env.NODE_ENV !== 'production') {
      return 'fallback-super-secret-auth-key-bltech-2024-min32bytes';
    }
    throw new AdminAuthConfigurationError();
  }

  return secret;
}

/** Load the legacy environment-provisioned admin identity. */
export function getAdminConfig() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();

  const secret = getAuthSecret();

  const hashMatch = passwordHash?.match(BCRYPT_HASH_PATTERN);
  const bcryptRounds = hashMatch ? Number(hashMatch[1]) : 0;

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !hashMatch ||
    bcryptRounds < 10 ||
    bcryptRounds > 14
  ) {
    throw new AdminAuthConfigurationError();
  }

  return {
    email,
    passwordHash,
    secret,
  };
}

export function getAdminCookieName() {
  return process.env.NODE_ENV === 'production'
    ? '__Host-bltech_admin_session'
    : 'bltech_admin_session';
}

export function buildAdminSessionCookie(
  token,
  maxAgeSeconds = ADMIN_SESSION_TTL_MS / 1000
) {
  const name = getAdminCookieName();

  const secure =
    process.env.NODE_ENV === 'production' ? '; Secure' : '';

  return `${name}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure}`;
}

export function buildClearedAdminSessionCookie() {
  const name = getAdminCookieName();

  const secure =
    process.env.NODE_ENV === 'production' ? '; Secure' : '';

  return `${name}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secure}`;
}

function getCredentialFingerprint(config) {
  return createHmac('sha256', config.secret)
    .update(`${config.email}\0${config.passwordHash}`)
    .digest('hex');
}

function userIdString(userId) {
  return typeof userId?.toHexString === 'function'
    ? userId.toHexString()
    : String(userId || '');
}

function getUserCredentialFingerprint(user, secret) {
  return createHmac('sha256', secret)
    .update(
      `${userIdString(user._id)}\0${user.role}\0${user.status}\0${user.password_hash}`
    )
    .digest('hex');
}

function hashSessionToken(token, secret) {
  return createHmac('sha256', secret)
    .update(token)
    .digest('hex');
}

function constantTimeHexEqual(left, right) {
  if (
    typeof left !== 'string' ||
    typeof right !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(left) ||
    !/^[a-f0-9]{64}$/i.test(right)
  ) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(left, 'hex'),
    Buffer.from(right, 'hex')
  );
}

function extractCookie(request, name) {
  const cookieHeader = request.headers.get('cookie') || '';

  for (const item of cookieHeader.split(';')) {
    const separator = item.indexOf('=');

    if (separator < 0) continue;

    if (item.slice(0, separator).trim() === name) {
      return item.slice(separator + 1).trim();
    }
  }

  return '';
}

function getAdminLoginRateLimitSettings() {
  if (process.env.NODE_ENV !== 'production') {
    return {
      max: DEVELOPMENT_LOGIN_LIMIT_MAX,
      windowMs: DEVELOPMENT_LOGIN_WINDOW_MS,
    };
  }

  return {
    max: ADMIN_LOGIN_RATE_LIMIT_MAX,
    windowMs: ADMIN_LOGIN_RATE_LIMIT_WINDOW_MS,
  };
}

async function ensureAdminIndexes(db) {
  if (indexedDatabases.has(db)) return;

  let pending = pendingIndexes.get(db);

  if (!pending) {
    pending = Promise.all([
      db.collection(ADMIN_SESSION_COLLECTION).createIndex(
        { token_hash: 1 },
        {
          unique: true,
          name: 'admin_sessions_token_hash_unique',
        }
      ),

      db.collection(ADMIN_SESSION_COLLECTION).createIndex(
        { expires_at: 1 },
        {
          expireAfterSeconds: 0,
          name: 'admin_sessions_expires_at_ttl',
        }
      ),
    ])
      .then(() => indexedDatabases.add(db))
      .catch((error) => {
        pendingIndexes.delete(db);
        throw error;
      });

    pendingIndexes.set(db, pending);
  }

  await pending;
}

async function ensureRateLimitIndex(db, collectionName) {
  let indexes = rateLimitIndexMaps.get(db);

  if (!indexes) {
    indexes = new Map();
    rateLimitIndexMaps.set(db, indexes);
  }

  if (indexes.get(collectionName) === true) return;

  let pending = indexes.get(collectionName);

  if (!pending) {
    const indexName = `${collectionName}_expires_at_ttl`;

    pending = db.collection(collectionName)
      .createIndex(
        { expires_at: 1 },
        {
          expireAfterSeconds: 0,
          name: indexName,
        }
      )
      .then(() => indexes.set(collectionName, true))
      .catch((error) => {
        indexes.delete(collectionName);
        throw error;
      });

    indexes.set(collectionName, pending);
  }

  await pending;
}

export async function createAdminSession(
  db,
  config,
  now = new Date()
) {
  await ensureAdminIndexes(db);

  const token = randomBytes(32).toString('base64url');

  const expiresAt = new Date(
    now.getTime() + ADMIN_SESSION_TTL_MS
  );

  const tokenHash = hashSessionToken(token, config.secret);

  const credentialFingerprint = getCredentialFingerprint(config);

  await db.collection(ADMIN_SESSION_COLLECTION).insertOne({
    token_hash: tokenHash,
    credential_fingerprint: credentialFingerprint,
    role: 'admin',
    created_at: now,
    expires_at: expiresAt,
  });

  return {
    token,
    expiresAt,
    tokenHash,
  };
}

/** Create a role session in the admin_sessions collection. */
export async function createUserSession(
  db,
  user,
  secret = getAuthSecret(),
  now = new Date()
) {
  if (!AUTH_ROLES.includes(user?.role) || !user?._id) {
    throw new Error(
      'A valid database user is required to create a session.'
    );
  }

  if (user.status === 'blocked' || user.status === 'suspended') {
    throw new Error('The account is not permitted for sign-in.');
  }

  await ensureAdminIndexes(db);

  const token = randomBytes(32).toString('base64url');

  const expiresAt = new Date(
    now.getTime() + ADMIN_SESSION_TTL_MS
  );

  const tokenHash = hashSessionToken(token, secret);

  const credentialFingerprint =
    getUserCredentialFingerprint(user, secret);

  await db.collection(ADMIN_SESSION_COLLECTION).insertOne({
    token_hash: tokenHash,
    credential_fingerprint: credentialFingerprint,
    user_id: user._id,
    role: user.role,
    created_at: now,
    expires_at: expiresAt,
  });

  return {
    token,
    expiresAt,
    tokenHash,
  };
}

export function getAdminTokenFromRequest(request) {
  return extractCookie(request, getAdminCookieName());
}

export async function getAuthSessionFromToken(
  token,
  now = new Date()
) {
  if (!token || !SESSION_TOKEN_PATTERN.test(token)) {
    return null;
  }

  // 1. Check in-memory fallback sessions first
  if (fallbackSessions.has(token)) {
    const session = fallbackSessions.get(token);
    if (!session.expiresAt || new Date(session.expiresAt) > now) {
      return {
        email: session.email,
        fullName: session.fullName || '',
        role: session.role || 'client',
        status: 'approved',
        userId: session.userId || session.email || 'fallback_client_user',
        expiresAt: session.expiresAt || new Date(now.getTime() + ADMIN_SESSION_TTL_MS),
      };
    }
  }

  let secret;
  try {
    secret = getAuthSecret();
  } catch {
    return null;
  }

  // 2. Query MongoDB with timeout protection
  let db = null;
  try {
    db = await Promise.race([
      getDb(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('MongoDB connection timeout')), 1500)
      ),
    ]);
  } catch {
    return null;
  }

  if (!db) return null;

  try {
    await ensureAdminIndexes(db);

    const session = await db
      .collection(ADMIN_SESSION_COLLECTION)
      .findOne(
        {
          token_hash: hashSessionToken(token, secret),
          expires_at: { $gt: now },
        },
        {
          projection: {
            _id: 0,
            user_id: 1,
            role: 1,
            credential_fingerprint: 1,
            expires_at: 1,
          },
        }
      );

    if (!session) return null;

    if (session.user_id) {
      if (!AUTH_ROLES.includes(session.role)) return null;

      const user = await db.collection(USER_COLLECTION).findOne(
        {
          _id: session.user_id,
          role: session.role,
        },
        {
          projection: {
            _id: 1,
            email: 1,
            email_normalized: 1,
            full_name: 1,
            role: 1,
            status: 1,
            password_hash: 1,
          },
        }
      );

      if (!user || user.status === 'blocked' || user.status === 'suspended') {
        return null;
      }

      if (
        !constantTimeHexEqual(
          session.credential_fingerprint,
          getUserCredentialFingerprint(user, secret)
        )
      ) {
        return null;
      }

      return {
        email: user.email_normalized || user.email,
        fullName: user.full_name || '',
        role: user.role,
        status: 'approved',
        userId: userIdString(user._id),
        expiresAt: session.expires_at,
      };
    }

    // Legacy environment-based admin session
    if (session.role && session.role !== 'admin') {
      return null;
    }

    let config;
    try {
      config = getAdminConfig();
    } catch {
      return null;
    }

    if (
      !constantTimeHexEqual(
        session.credential_fingerprint,
        getCredentialFingerprint(config)
      )
    ) {
      return null;
    }

    return {
      email: config.email,
      fullName: '',
      role: 'admin',
      status: 'active',
      userId: 'admin_env',
      expiresAt: session.expires_at,
    };
  } catch {
    return null;
  }
}

export async function getAuthSessionFromRequest(request) {
  return getAuthSessionFromToken(
    getAdminTokenFromRequest(request)
  );
}

export async function getAdminSessionFromToken(
  token,
  now = new Date()
) {
  const session = await getAuthSessionFromToken(token, now);

  if (!session || session.role !== 'admin') return null;

  return {
    email: session.email,
    expiresAt: session.expiresAt,
  };
}

export async function getAdminSessionFromRequest(request) {
  return getAdminSessionFromToken(
    getAdminTokenFromRequest(request)
  );
}

export async function revokeAuthSession(
  db,
  token,
  secret = getAuthSecret()
) {
  if (!token) return;

  if (fallbackSessions.has(token)) {
    fallbackSessions.delete(token);
  }

  if (!SESSION_TOKEN_PATTERN.test(token)) return;

  if (db) {
    try {
      await db.collection(ADMIN_SESSION_COLLECTION).deleteOne({
        token_hash: hashSessionToken(token, secret),
      });
    } catch {
      // Ignore DB errors during revoke
    }
  }
}

export async function revokeAdminSession(db, token, config) {
  return revokeAuthSession(db, token, config.secret);
}

export async function checkAdminLoginRateLimit(
  db,
  clientAddress,
  secret,
  now = new Date()
) {
  const settings = getAdminLoginRateLimitSettings();

  return checkAddressRateLimit(
    db,
    clientAddress,
    secret,
    ADMIN_LOGIN_RATE_LIMIT_COLLECTION,
    settings.max,
    settings.windowMs,
    now
  );
}

export async function checkRegistrationRateLimit(
  db,
  clientAddress,
  secret,
  now = new Date()
) {
  return checkAddressRateLimit(
    db,
    clientAddress,
    secret,
    REGISTRATION_RATE_LIMIT_COLLECTION,
    REGISTRATION_RATE_LIMIT_MAX,
    REGISTRATION_RATE_LIMIT_WINDOW_MS,
    now
  );
}

async function checkAddressRateLimit(
  db,
  clientAddress,
  secret,
  collectionName,
  max,
  windowMs,
  now
) {
  if (
    !secret ||
    Buffer.byteLength(secret, 'utf8') < MIN_SECRET_BYTES
  ) {
    throw new AdminAuthConfigurationError();
  }

  const windowNumber = Math.floor(
    now.getTime() / windowMs
  );

  const windowStart = windowNumber * windowMs;

  const windowEnd = windowStart + windowMs;

  const clientHash = createHmac('sha256', secret)
    .update(clientAddress || 'unknown')
    .digest('hex');

  const windowId = `${clientHash}:${windowNumber}`;

  const expiresAt = new Date(windowEnd + windowMs);

  const collection = db.collection(collectionName);

  await ensureRateLimitIndex(db, collectionName);

  let counter;

  try {
    counter = await collection.findOneAndUpdate(
      { _id: windowId },
      {
        $inc: { count: 1 },
        $setOnInsert: {
          window_started_at: new Date(windowStart),
          expires_at: expiresAt,
        },
      },
      {
        upsert: true,
        returnDocument: 'after',
      }
    );
  } catch (error) {
    if (error?.code !== 11000) throw error;

    counter = await collection.findOneAndUpdate(
      { _id: windowId },
      { $inc: { count: 1 } },
      { returnDocument: 'after' }
    );
  }

  if (!counter || typeof counter.count !== 'number') {
    throw new Error(
      'The authentication rate-limit counter could not be updated.'
    );
  }

  return {
    allowed: counter.count <= max,
    limit: max,
    remaining: Math.max(0, max - counter.count),
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((windowEnd - now.getTime()) / 1000)
    ),
  };
}

export async function verifyAdminCredentials(
  email,
  password,
  config = getAdminConfig()
) {
  if (
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return false;
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return false;
  }

  const normalizedEmail = email.trim().toLowerCase();

  const passwordMatches = await bcrypt.compare(
    password,
    config.passwordHash
  );

  return normalizedEmail === config.email && passwordMatches;
}

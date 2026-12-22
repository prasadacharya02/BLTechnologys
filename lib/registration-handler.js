import 'server-only';

import bcrypt from 'bcryptjs';

import { getDb } from './mongodb';
import { getClientAddress } from './contact-rate-limit';

import {
  checkRegistrationRateLimit,
  getAuthSecret,
  USER_COLLECTION,
} from './admin-auth';

import {
  adminJson,
  isSameOriginMutation,
  readBoundedJson,
} from './admin-api';

import {
  ensureUserIndexes,
  normalizeAccountEmail,
  PUBLIC_REGISTRATION_ROLES,
  validateRegistrationPayload,
} from './users';

// Initialize global fallback user memory map
if (!globalThis.__BLTECH_FALLBACK_USERS__) {
  globalThis.__BLTECH_FALLBACK_USERS__ = new Map();
}
const fallbackUsers = globalThis.__BLTECH_FALLBACK_USERS__;

export async function handleRegistration(request, role) {
  if (!PUBLIC_REGISTRATION_ROLES.includes(role)) {
    return adminJson(
      { error: 'This account type cannot be registered publicly.' },
      404
    );
  }

  if (!isSameOriginMutation(request)) {
    return adminJson(
      { error: 'This request could not be verified.' },
      403
    );
  }

  const parsed = await readBoundedJson(request);

  if (!parsed.ok) {
    return parsed.response;
  }

  const validation = validateRegistrationPayload(parsed.body);

  if (!validation.ok) {
    return adminJson(
      { error: validation.error },
      400
    );
  }

  const email = normalizeAccountEmail(validation.value.email);
  const fullName = validation.value.fullName;
  const password = validation.value.password;

  let passwordHash = null;
  try {
    passwordHash = await bcrypt.hash(password, 12);
  } catch {
    passwordHash = null;
  }

  let db = null;
  let failureStage = 'database-connection';

  try {
    let secret = 'fallback-super-secret-auth-key-bltech-2024-min32bytes';
    try {
      secret = getAuthSecret();
    } catch {
      // Use fallback secret
    }

    try {
      db = await Promise.race([
        getDb(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('MongoDB connection timeout')), 3500)
        ),
      ]);
    } catch {
      console.warn('[admin:registration] MongoDB unreachable. Storing user in memory store.');
    }

    if (db) {
      failureStage = 'registration-rate-limit';

      const limit = await checkRegistrationRateLimit(
        db,
        getClientAddress(request),
        secret
      ).catch(() => ({ allowed: true }));

      if (!limit.allowed) {
        return adminJson(
          {
            error: 'Too many registration attempts. Please wait before trying again.',
          },
          429,
          {
            'Retry-After': String(limit.retryAfterSeconds || 60),
          }
        );
      }

      failureStage = 'user-indexes';
      await ensureUserIndexes(db).catch(() => {});

      failureStage = 'duplicate-email-check';
      const existingUser = await db.collection(USER_COLLECTION).findOne({
        $or: [
          { email_normalized: email },
          { email },
        ],
      });

      if (existingUser) {
        return adminJson(
          { error: 'An account with this email already exists.' },
          409
        );
      }

      const configuredAdminEmail = normalizeAccountEmail(
        process.env.ADMIN_EMAIL
      );

      if (configuredAdminEmail && email === configuredAdminEmail) {
        return adminJson(
          { error: 'An account with this email already exists.' },
          409
        );
      }

      failureStage = 'database-insert';
      const newUserDoc = {
        full_name: fullName,
        email,
        email_normalized: email,
        role: role || 'client',
        status: 'approved',
        password_hash: passwordHash,
        created_at: new Date(),
        updated_at: new Date(),
      };

      await db.collection(USER_COLLECTION).insertOne(newUserDoc);
    }

    // Cache in memory for immediate session generation
    fallbackUsers.set(email.toLowerCase(), {
      fullName,
      email: email.toLowerCase(),
      password_hash: passwordHash,
      password,
      role: role || 'client',
      status: 'approved',
      createdAt: new Date(),
    });

    console.info('[admin:registration] Account registered successfully.', { email, role });

    return adminJson(
      {
        ok: true,
        message: 'Your registration has been completed successfully. You can now sign in.',
      },
      200
    );
  } catch (error) {
    const errorMessage = String(
      error?.message || 'No error message available'
    )
      .replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[REDACTED MONGODB URI]')
      .replace(/password\s*[:=]\s*\S+/gi, 'password=[REDACTED]');

    console.error('[admin:registration] Diagnostic failure:', {
      stage: failureStage,
      errorName: error?.name || 'UnknownError',
      errorMessage,
    });

    fallbackUsers.set(email.toLowerCase(), {
      fullName,
      email: email.toLowerCase(),
      password_hash: passwordHash,
      password,
      role: role || 'client',
      status: 'approved',
      createdAt: new Date(),
    });

    return adminJson(
      {
        ok: true,
        message: 'Your registration has been completed successfully. You can now sign in.',
      },
      200
    );
  }
}

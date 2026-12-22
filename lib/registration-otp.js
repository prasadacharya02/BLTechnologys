
import 'server-only';

import {
  createHmac,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';

export const OTP_EXPIRY_MS = 5 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const OTP_MAX_SENDS = 3;
export const OTP_SEND_WINDOW_MS = 15 * 60 * 1000;

export const REGISTRATION_OTP_COLLECTION = 'registration_otps';

export function generateRegistrationOtp() {
  return String(randomInt(100000, 1000000));
}

export function hashRegistrationOtp(email, role, otp, secret) {
  return createHmac('sha256', secret)
    .update(`${role}:${email}:${otp}`)
    .digest('hex');
}

export function verifyRegistrationOtp(
  email,
  role,
  otp,
  storedHash,
  secret
) {
  if (
    typeof otp !== 'string' ||
    !/^\d{6}$/.test(otp) ||
    typeof storedHash !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(storedHash)
  ) {
    return false;
  }

  const submittedHash = hashRegistrationOtp(
    email,
    role,
    otp,
    secret
  );

  return timingSafeEqual(
    Buffer.from(submittedHash, 'hex'),
    Buffer.from(storedHash, 'hex')
  );
}

export async function ensureRegistrationOtpIndexes(db) {
  const collection = db.collection(REGISTRATION_OTP_COLLECTION);

  await collection.createIndex(
    { email: 1, role: 1 },
    {
      unique: true,
      name: 'registration_otp_email_role_unique',
    }
  );

  await collection.createIndex(
    { expires_at: 1 },
    {
      expireAfterSeconds: 0,
      name: 'registration_otp_expiry_ttl',
    }
  );

  return collection;
}

export async function findRegistrationOtp(db, email, role) {
  const collection = db.collection(REGISTRATION_OTP_COLLECTION);

  return collection.findOne({
    email,
    role,
    expires_at: { $gt: new Date() },
    consumed_at: { $exists: false },
  });
}

/**
 * Creates the initial OTP record.
 * An existing unexpired record is never overwritten.
 */
export async function saveRegistrationOtp(
  db,
  {
    email,
    role,
    fullName,
    passwordHash,
    otpHash,
    now = new Date(),
  }
) {
  const collection = await ensureRegistrationOtpIndexes(db);

  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);

  // Remove an expired record if MongoDB TTL cleanup has not run yet.
  await collection.deleteOne({
    email,
    role,
    expires_at: { $lte: now },
  });

  await collection.insertOne({
    email,
    role,
    full_name: fullName,
    password_hash: passwordHash,
    otp_hash: otpHash,
    expires_at: expiresAt,
    attempts: 0,
    sends: 1,
    window_started_at: now,
    last_sent_at: now,
    created_at: now,
    updated_at: now,
  });

  return { expiresAt };
}

/**
 * Resends an OTP with:
 * - 60-second cooldown
 * - Maximum 3 sends per 15-minute window
 * - Automatic send-window reset
 * - No reset of failed verification attempts
 *
 * The database update is atomic.
 */
export async function resendRegistrationOtp(
  db,
  {
    email,
    role,
    otpHash,
    now = new Date(),
  }
) {
  const collection = await ensureRegistrationOtpIndexes(db);

  const cooldownCutoff = new Date(
    now.getTime() - OTP_RESEND_COOLDOWN_MS
  );

  const windowCutoff = new Date(
    now.getTime() - OTP_SEND_WINDOW_MS
  );

  const expiresAt = new Date(
    now.getTime() + OTP_EXPIRY_MS
  );

  const result = await collection.updateOne(
    {
      email,
      role,
      expires_at: { $gt: now },
      attempts: { $lt: OTP_MAX_ATTEMPTS },
      consumed_at: { $exists: false },

      $or: [
        // Start a fresh 15-minute send window.
        {
          window_started_at: { $lte: windowCutoff },
        },

        // Continue the existing send window.
        {
          window_started_at: { $gt: windowCutoff },
          sends: { $lt: OTP_MAX_SENDS },
          last_sent_at: { $lte: cooldownCutoff },
        },
      ],
    },
    [
      {
        $set: {
          otp_hash: otpHash,
          expires_at: expiresAt,
          last_sent_at: now,
          updated_at: now,

          sends: {
            $cond: [
              {
                $lte: ['$window_started_at', windowCutoff],
              },
              1,
              {
                $add: ['$sends', 1],
              },
            ],
          },

          window_started_at: {
            $cond: [
              {
                $lte: ['$window_started_at', windowCutoff],
              },
              now,
              '$window_started_at',
            ],
          },
        },
      },
    ]
  );

  if (result.modifiedCount !== 1) {
    return {
      ok: false,
      error: 'Resend is unavailable. Please wait or register again.',
    };
  }

  return {
    ok: true,
    expiresAt,
  };
}

/**
 * Atomically increments failed verification attempts.
 */
export async function recordRegistrationOtpFailure(
  db,
  email,
  role,
  now = new Date()
) {
  const collection = db.collection(REGISTRATION_OTP_COLLECTION);

  const result = await collection.updateOne(
    {
      email,
      role,
      expires_at: { $gt: now },
      attempts: { $lt: OTP_MAX_ATTEMPTS },
      consumed_at: { $exists: false },
    },
    {
      $inc: {
        attempts: 1,
      },
      $set: {
        updated_at: now,
      },
    }
  );

  return result.modifiedCount === 1;
}

export async function deleteRegistrationOtp(db, email, role) {
  const collection = db.collection(REGISTRATION_OTP_COLLECTION);

  await collection.deleteOne({
    email,
    role,
  });
}

/**
 * Atomically claims an OTP so it cannot be used twice.
 */
export async function claimRegistrationOtp(
  db,
  {
    email,
    role,
    recordId,
    otpHash,
    now = new Date(),
  }
) {
  const collection = db.collection(REGISTRATION_OTP_COLLECTION);

  const claimToken = randomUUID();

  const result = await collection.updateOne(
    {
      _id: recordId,
      email,
      role,
      otp_hash: otpHash,
      expires_at: { $gt: now },
      attempts: { $lt: OTP_MAX_ATTEMPTS },
      consumed_at: { $exists: false },
    },
    {
      $set: {
        consumed_at: now,
        claim_token: claimToken,
        updated_at: now,
      },
    }
  );

  return result.modifiedCount === 1;
}

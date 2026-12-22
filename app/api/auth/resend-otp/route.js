
import 'server-only';

import { getDb } from '../../../../lib/mongodb';
import { getAuthSecret } from '../../../../lib/admin-auth';
import { sendVerificationOtp } from '../../../../lib/email-service';

import {
  adminJson,
  isSameOriginMutation,
  logAdminFailure,
  readBoundedJson,
} from '../../../../lib/admin-api';

import {
  normalizeAccountEmail,
  PUBLIC_REGISTRATION_ROLES,
} from '../../../../lib/users';

import {
  generateRegistrationOtp,
  hashRegistrationOtp,
  findRegistrationOtp,
  OTP_MAX_ATTEMPTS,
  OTP_EXPIRY_MS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_MAX_SENDS,
  OTP_SEND_WINDOW_MS,
} from '../../../../lib/registration-otp';

export const runtime = 'nodejs';

export async function POST(request) {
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

  const body = parsed.body;

  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some(
      (key) => !['email', 'role'].includes(key)
    )
  ) {
    return adminJson(
      { error: 'Invalid resend request.' },
      400
    );
  }

  const email = normalizeAccountEmail(body.email);
  const role = body.role;

  if (
    !email ||
    email.length > 254 ||
    !PUBLIC_REGISTRATION_ROLES.includes(role)
  ) {
    return adminJson(
      { error: 'Enter a valid email and account type.' },
      400
    );
  }

  let failureStage = 'auth-secret';

  try {
    const secret = getAuthSecret();

    failureStage = 'database-connection';
    const db = await getDb();

    failureStage = 'otp-lookup';

    const record = await findRegistrationOtp(
      db,
      email,
      role
    );

    if (!record) {
      return adminJson(
        {
          error: 'No active verification request found. Please register again.',
        },
        400
      );
    }

    const now = new Date();

    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      return adminJson(
        {
          error: 'Maximum verification attempts reached. Please register again.',
        },
        429
      );
    }

    const windowExpired =
      now.getTime() - new Date(record.window_started_at).getTime()
      >= OTP_SEND_WINDOW_MS;

    const cooldownRemaining =
      OTP_RESEND_COOLDOWN_MS -
      (now.getTime() - new Date(record.last_sent_at).getTime());

    if (
      !windowExpired &&
      cooldownRemaining > 0
    ) {
      return adminJson(
        { error: 'Please wait before requesting another code.' },
        429,
        {
          'Retry-After': String(
            Math.ceil(cooldownRemaining / 1000)
          ),
        }
      );
    }

    if (
      !windowExpired &&
      record.sends >= OTP_MAX_SENDS
    ) {
      return adminJson(
        {
          error: 'Maximum resend limit reached. Please try again after 15 minutes.',
        },
        429
      );
    }

    failureStage = 'otp-generation';

    const otp = generateRegistrationOtp();

    const otpHash = hashRegistrationOtp(
      email,
      role,
      otp,
      secret
    );

    // Send first so a mail failure does not invalidate the old OTP.
    failureStage = 'otp-email';

    await sendVerificationOtp(email, otp);

    failureStage = 'otp-storage';

    const collection = db.collection('registration_otps');

    const windowCutoff = new Date(
      now.getTime() - OTP_SEND_WINDOW_MS
    );

    const cooldownCutoff = new Date(
      now.getTime() - OTP_RESEND_COOLDOWN_MS
    );

    const expiresAt = new Date(
      now.getTime() + OTP_EXPIRY_MS
    );

    const updateResult = await collection.updateOne(
      {
        _id: record._id,
        email,
        role,
        otp_hash: record.otp_hash,
        attempts: record.attempts,
        sends: record.sends,
        last_sent_at: record.last_sent_at,
        window_started_at: record.window_started_at,
        expires_at: { $gt: now },
        consumed_at: { $exists: false },
        $or: [
          {
            window_started_at: { $lte: windowCutoff },
          },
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
                  $lte: [
                    '$window_started_at',
                    windowCutoff,
                  ],
                },
                1,
                { $add: ['$sends', 1] },
              ],
            },

            window_started_at: {
              $cond: [
                {
                  $lte: [
                    '$window_started_at',
                    windowCutoff,
                  ],
                },
                now,
                '$window_started_at',
              ],
            },
          },
        },
      ]
    );

    if (updateResult.modifiedCount !== 1) {
      console.warn(
        '[admin:registration] OTP resend state changed before update.'
      );

      return adminJson(
        {
          error: 'The verification request changed. Please use the latest code or try again.',
        },
        409
      );
    }

    console.info(
      '[admin:registration] Verification code resent.',
      { role }
    );

    return adminJson(
      {
        ok: true,
        message: 'A new verification code has been sent to your email.',
        expiresIn: OTP_EXPIRY_MS / 1000,
      },
      200
    );
  } catch (error) {
    console.error(
      '[admin:registration] OTP resend failure:',
      {
        stage: failureStage,
        errorName: error?.name || 'UnknownError',
        errorCode: error?.code || 'N/A',
      }
    );

    logAdminFailure('registration-otp-resend', error);

    return adminJson(
      {
        error: 'Unable to resend the verification code right now.',
      },
      503
    );
  }
}

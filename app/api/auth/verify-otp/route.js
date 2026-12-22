
import 'server-only';

import { getDb } from '../../../../lib/mongodb';
import { getAuthSecret } from '../../../../lib/admin-auth';

import {
  adminJson,
  isSameOriginMutation,
  logAdminFailure,
  readBoundedJson,
} from '../../../../lib/admin-api';

import {
  createPendingAccountWithPasswordHash,
  normalizeAccountEmail,
  PUBLIC_REGISTRATION_ROLES,
} from '../../../../lib/users';

import {
  OTP_MAX_ATTEMPTS,
  verifyRegistrationOtp,
  recordRegistrationOtpFailure,
  claimRegistrationOtp,
  deleteRegistrationOtp,
  REGISTRATION_OTP_COLLECTION,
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
      (key) => !['email', 'role', 'otp'].includes(key)
    )
  ) {
    return adminJson(
      { error: 'Invalid verification request.' },
      400
    );
  }

  const email = normalizeAccountEmail(body.email);
  const role = body.role;
  const otp = body.otp;

  if (
    !email ||
    email.length > 254 ||
    !PUBLIC_REGISTRATION_ROLES.includes(role) ||
    typeof otp !== 'string' ||
    !/^\d{6}$/.test(otp)
  ) {
    return adminJson(
      {
        error: 'Enter a valid email, account type and 6-digit code.',
      },
      400
    );
  }

  let failureStage = 'auth-secret';

  try {
    const secret = getAuthSecret();

    failureStage = 'database-connection';
    const db = await getDb();

    const otpCollection = db.collection(
      REGISTRATION_OTP_COLLECTION
    );

    failureStage = 'otp-lookup';

    const record = await otpCollection.findOne({
      email,
      role,
      expires_at: { $gt: new Date() },
    });

    if (!record) {
      return adminJson(
        {
          error: 'Verification code is invalid or expired. Please register again.',
        },
        400
      );
    }

    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      await deleteRegistrationOtp(db, email, role);

      return adminJson(
        {
          error: 'Maximum verification attempts reached. Please register again.',
        },
        429
      );
    }

    failureStage = 'otp-verification';

    const isValid = verifyRegistrationOtp(
      email,
      role,
      otp,
      record.otp_hash,
      secret
    );

    if (!isValid) {
      if (record.consumed_at) {
        return adminJson(
          {
            error: 'Verification code is invalid or expired.',
          },
          400
        );
      }

      const updated = await recordRegistrationOtpFailure(
        db,
        email,
        role
      );

      if (!updated) {
        return adminJson(
          {
            error: 'Maximum verification attempts reached. Please register again.',
          },
          429
        );
      }

      const updatedRecord = await otpCollection.findOne({
        _id: record._id,
        email,
        role,
        expires_at: { $gt: new Date() },
        consumed_at: { $exists: false },
      });

      if (
        !updatedRecord ||
        updatedRecord.attempts >= OTP_MAX_ATTEMPTS
      ) {
        await deleteRegistrationOtp(db, email, role);

        return adminJson(
          {
            error: 'Maximum verification attempts reached. Please register again.',
          },
          429
        );
      }

      return adminJson(
        {
          error: 'Incorrect verification code. Please try again.',
          attemptsRemaining:
            OTP_MAX_ATTEMPTS - updatedRecord.attempts,
        },
        400
      );
    }

    // Claim the OTP once. The helper returns true or false.
    if (!record.consumed_at) {
      failureStage = 'otp-claim';

      const claimed = await claimRegistrationOtp(db, {
        email,
        role,
        recordId: record._id,
        otpHash: record.otp_hash,
      });

      if (!claimed) {
        // Another request may already have claimed this OTP.
        const latestRecord = await otpCollection.findOne({
          _id: record._id,
          email,
          role,
          otp_hash: record.otp_hash,
          expires_at: { $gt: new Date() },
          consumed_at: { $exists: true },
        });

        if (!latestRecord) {
          return adminJson(
            {
              error: 'This verification code has already been used or expired.',
            },
            409
          );
        }
      }
    }

    // Create the account or recover an earlier successful insert.
    failureStage = 'account-creation';

    const result = await createPendingAccountWithPasswordHash(
      db,
      role,
      {
        fullName: record.full_name,
        email,
        passwordHash: record.password_hash,
      },
      {
        registrationId: record._id,
      }
    );

    if (!result.ok) {
      if (result.status === 409) {
        await deleteRegistrationOtp(db, email, role);
      }

      return adminJson(
        { error: result.error },
        result.status
      );
    }

    // Delete temporary OTP data after account creation.
    failureStage = 'otp-cleanup';

    await deleteRegistrationOtp(db, email, role);

    console.info(
      '[admin:registration] Email verified and account created.',
      {
        role,
        status: 'pending',
      }
    );

    return adminJson(
      {
        ok: true,
        verified: true,
        message:
          'Email verified successfully. Your registration is awaiting administrator approval.',
        account: result.account,
      },
      201
    );
  } catch (error) {
    console.error(
      '[admin:registration] OTP verification failure:',
      {
        stage: failureStage,
        errorName: error?.name || 'UnknownError',
        errorCode: error?.code || 'N/A',
      }
    );

    logAdminFailure(
      'registration-otp-verification',
      error
    );

    return adminJson(
      {
        error: 'Email verification is temporarily unavailable.',
      },
      503
    );
  }
}

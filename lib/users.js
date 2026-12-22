import 'server-only';
import { ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';
import { USER_COLLECTION } from './admin-auth';

export const PUBLIC_REGISTRATION_ROLES = Object.freeze(['client', 'partner']);
export const USER_STATUS_PENDING = 'pending';
export const USER_STATUS_APPROVED = 'approved';
export const USER_STATUS_REJECTED = 'rejected';
export const USER_STATUS_ACTIVE = 'active';
export const USER_REGISTRATION_PAGE_SIZE_DEFAULT = 20;
export const USER_REGISTRATION_PAGE_SIZE_MAX = 50;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SPECIAL_CHAR_PATTERN = /[^A-Za-z0-9]/;
const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F-\u009F]/g;
const indexedDatabases = new WeakSet();
const pendingIndexes = new WeakMap();

export async function ensureUserIndexes(db) {
  if (indexedDatabases.has(db)) return;

  let pending = pendingIndexes.get(db);

  if (!pending) {
    pending = Promise.all([
      db.collection(USER_COLLECTION).createIndex(
        { email_normalized: 1 },
        { unique: true, name: 'users_email_normalized_unique' }
      ),
      db.collection(USER_COLLECTION).createIndex(
        { role: 1, status: 1, created_at: -1 },
        { name: 'users_role_status_created_at' }
      ),
      db.collection(USER_COLLECTION).createIndex(
        { registration_id: 1 },
        {
          unique: true,
          sparse: true,
          name: 'users_registration_id_unique',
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

export function normalizeAccountEmail(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFKC').trim().toLowerCase();
}

export function cleanProfileName(value) {
  if (typeof value !== 'string') return '';

  return value
    .normalize('NFC')
    .replace(CONTROL_CHARACTERS, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateRegistrationPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      ok: false,
      error: 'Please provide valid registration details.',
    };
  }

  if (
    Object.keys(body).some(
      (key) =>
        !['fullName', 'email', 'password', 'confirmPassword'].includes(key)
    )
  ) {
    return {
      ok: false,
      error: 'The registration contains unsupported fields.',
    };
  }

  if (
    ['fullName', 'email', 'password', 'confirmPassword'].some(
      (key) => typeof body[key] !== 'string'
    )
  ) {
    return {
      ok: false,
      error: 'Complete all required registration fields.',
    };
  }

  const fullName = cleanProfileName(body.fullName);
  const email = normalizeAccountEmail(body.email);
  const password = body.password;
  const confirmPassword = body.confirmPassword;

  if (fullName.length < 2 || fullName.length > 100) {
    return {
      ok: false,
      error: 'Name must be between 2 and 100 characters.',
    };
  }

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return {
      ok: false,
      error: 'Enter a valid email address.',
    };
  }

  const passwordBytes = Buffer.byteLength(password, 'utf8');

  if (password.length < 8 || passwordBytes > 72) {
    return {
      ok: false,
      error: 'Password must be at least 8 characters long.',
    };
  }

  if (!SPECIAL_CHAR_PATTERN.test(password)) {
    return {
      ok: false,
      error: 'Password must contain at least one special character (e.g. !@#$%^&*).',
    };
  }

  if (password !== confirmPassword) {
    return {
      ok: false,
      error: 'Passwords do not match.',
    };
  }

  return {
    ok: true,
    value: {
      fullName,
      email,
      password,
    },
  };
}

function isDuplicateKey(error) {
  return error?.code === 11000;
}

export async function createPendingAccount(
  db,
  role,
  input,
  { now = new Date() } = {}
) {
  if (!PUBLIC_REGISTRATION_ROLES.includes(role)) {
    return {
      ok: false,
      status: 400,
      error: 'This account type cannot be registered publicly.',
    };
  }

  const validation = validateRegistrationPayload(input);

  if (!validation.ok) {
    return {
      ok: false,
      status: 400,
      error: validation.error,
    };
  }

  await ensureUserIndexes(db);

  const normalizedEmail = validation.value.email;
  const configuredAdminEmail = normalizeAccountEmail(
    process.env.ADMIN_EMAIL
  );

  if (configuredAdminEmail && normalizedEmail === configuredAdminEmail) {
    return {
      ok: false,
      status: 409,
      error: 'An account with this email already exists.',
    };
  }

  const passwordHash = await bcrypt.hash(
    validation.value.password,
    12
  );

  const document = {
    full_name: validation.value.fullName,
    email: normalizedEmail,
    email_normalized: normalizedEmail,
    role,
    status: USER_STATUS_APPROVED,
    password_hash: passwordHash,
    created_at: now,
    updated_at: now,
  };

  try {
    await db.collection(USER_COLLECTION).insertOne(document);

    return {
      ok: true,
      account: toSafeAccount(document),
    };
  } catch (error) {
    if (isDuplicateKey(error)) {
      return {
        ok: false,
        status: 409,
        error: 'An account with this email already exists.',
      };
    }

    throw error;
  }
}

/**
 * Creates an approved client or partner account after OTP verification.
 */
export async function createPendingAccountWithPasswordHash(
  db,
  role,
  input,
  { now = new Date(), registrationId } = {}
) {
  if (!PUBLIC_REGISTRATION_ROLES.includes(role)) {
    return {
      ok: false,
      status: 400,
      error: 'This account type cannot be registered publicly.',
    };
  }

  if (!input || typeof input !== 'object') {
    return {
      ok: false,
      status: 400,
      error: 'Invalid verified registration details.',
    };
  }

  if (
    !registrationId ||
    !ObjectId.isValid(registrationId)
  ) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid registration reference.',
    };
  }

  const registrationObjectId =
    registrationId instanceof ObjectId
      ? registrationId
      : new ObjectId(registrationId);

  const fullName = cleanProfileName(input.fullName);
  const normalizedEmail = normalizeAccountEmail(input.email);
  const passwordHash = input.passwordHash;

  if (fullName.length < 2 || fullName.length > 100) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid verified registration details.',
    };
  }

  if (
    normalizedEmail.length > 254 ||
    !EMAIL_PATTERN.test(normalizedEmail)
  ) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid verified registration details.',
    };
  }

  if (
    typeof passwordHash !== 'string' ||
    !/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(passwordHash)
  ) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid verified registration details.',
    };
  }

  await ensureUserIndexes(db);

  const collection = db.collection(USER_COLLECTION);

  const existingRegistration = await collection.findOne({
    registration_id: registrationObjectId,
  });

  if (existingRegistration) {
    if (
      existingRegistration.email_normalized !== normalizedEmail ||
      existingRegistration.role !== role
    ) {
      return {
        ok: false,
        status: 409,
        error: 'Registration details do not match.',
      };
    }

    return {
      ok: true,
      account: toSafeAccount(existingRegistration),
    };
  }

  const configuredAdminEmail = normalizeAccountEmail(
    process.env.ADMIN_EMAIL
  );

  if (
    configuredAdminEmail &&
    normalizedEmail === configuredAdminEmail
  ) {
    return {
      ok: false,
      status: 409,
      error: 'An account with this email already exists.',
    };
  }

  const document = {
    full_name: fullName,
    email: normalizedEmail,
    email_normalized: normalizedEmail,
    role,
    status: USER_STATUS_APPROVED,
    password_hash: passwordHash,
    registration_id: registrationObjectId,
    created_at: now,
    updated_at: now,
  };

  try {
    await collection.insertOne(document);

    return {
      ok: true,
      account: toSafeAccount(document),
    };
  } catch (error) {
    if (isDuplicateKey(error)) {
      const recovered = await collection.findOne({
        registration_id: registrationObjectId,
      });

      if (
        recovered &&
        recovered.email_normalized === normalizedEmail &&
        recovered.role === role
      ) {
        return {
          ok: true,
          account: toSafeAccount(recovered),
        };
      }

      return {
        ok: false,
        status: 409,
        error: 'An account with this email already exists.',
      };
    }

    throw error;
  }
}

/** Server/CLI-only provisioning path for admin accounts. */
export async function createAdminAccount(
  db,
  input,
  { now = new Date() } = {}
) {
  const validation = validateRegistrationPayload({
    ...input,
    confirmPassword: input?.password,
  });

  if (!validation.ok) {
    return {
      ok: false,
      status: 400,
      error: validation.error,
    };
  }

  await ensureUserIndexes(db);

  const normalizedEmail = validation.value.email;
  const configuredAdminEmail = normalizeAccountEmail(
    process.env.ADMIN_EMAIL
  );

  if (configuredAdminEmail && normalizedEmail === configuredAdminEmail) {
    return {
      ok: false,
      status: 409,
      error: 'This email is already configured as the legacy administrator.',
    };
  }

  const document = {
    full_name: validation.value.fullName,
    email: normalizedEmail,
    email_normalized: normalizedEmail,
    role: 'admin',
    status: USER_STATUS_ACTIVE,
    password_hash: await bcrypt.hash(
      validation.value.password,
      12
    ),
    created_at: now,
    updated_at: now,
  };

  try {
    await db.collection(USER_COLLECTION).insertOne(document);

    return {
      ok: true,
      account: toSafeAccount(document),
    };
  } catch (error) {
    if (isDuplicateKey(error)) {
      return {
        ok: false,
        status: 409,
        error: 'An account with this email already exists.',
      };
    }

    throw error;
  }
}

export function toSafeAccount(account) {
  return {
    id: account?._id?.toHexString?.() || '',
    fullName:
      typeof account?.full_name === 'string'
        ? account.full_name
        : '',
    email:
      typeof (account?.email_normalized || account?.email) === 'string'
        ? account.email_normalized || account.email
        : '',
    role: account?.role || '',
    status: account?.status || '',
    createdAt:
      account?.created_at instanceof Date
        ? account.created_at.toISOString()
        : null,
    updatedAt:
      account?.updated_at instanceof Date
        ? account.updated_at.toISOString()
        : null,
  };
}

function parsePagination(searchParams) {
  const pageRaw = searchParams.get('page') || '1';
  const limitRaw =
    searchParams.get('limit') ||
    String(USER_REGISTRATION_PAGE_SIZE_DEFAULT);

  if (!/^\d+$/.test(pageRaw) || !/^\d+$/.test(limitRaw)) {
    return null;
  }

  const page = Number(pageRaw);
  const limit = Number(limitRaw);

  if (!Number.isSafeInteger(page) || page < 1 || page > 10000) {
    return null;
  }

  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > USER_REGISTRATION_PAGE_SIZE_MAX
  ) {
    return null;
  }

  return { page, limit };
}

export async function listRegistrations(db, searchParams) {
  const pagination = parsePagination(searchParams);

  if (!pagination) {
    return { ok: false };
  }

  await ensureUserIndexes(db);

  const filter = {
    role: { $in: [...PUBLIC_REGISTRATION_ROLES] },
    status: USER_STATUS_PENDING,
  };

  const collection = db.collection(USER_COLLECTION);

  const [total, documents] = await Promise.all([
    collection.countDocuments(filter),

    collection
      .find(filter, {
        projection: {
          _id: 1,
          full_name: 1,
          email: 1,
          email_normalized: 1,
          role: 1,
          status: 1,
          created_at: 1,
        },
      })
      .sort({ created_at: -1, _id: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .toArray(),
  ]);

  const totalPages = Math.ceil(total / pagination.limit);

  return {
    ok: true,
    data: documents.map(toSafeAccount),
    pagination: {
      ...pagination,
      total,
      totalPages,
      hasPrevious: pagination.page > 1,
      hasNext: pagination.page < totalPages,
    },
  };
}

export async function decideRegistration(
  db,
  id,
  decision,
  reviewerEmail,
  { now = new Date() } = {}
) {
  if (!ObjectId.isValid(id)) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid account ID.',
    };
  }

  if (!['approve', 'reject'].includes(decision)) {
    return {
      ok: false,
      status: 400,
      error: 'Choose approve or reject.',
    };
  }

  await ensureUserIndexes(db);

  const collection = db.collection(USER_COLLECTION);
  const objectId = new ObjectId(id);

  const account = await collection.findOne(
    {
      _id: objectId,
      role: { $in: [...PUBLIC_REGISTRATION_ROLES] },
    },
    {
      projection: {
        _id: 1,
        status: 1,
      },
    }
  );

  if (!account) {
    return {
      ok: false,
      status: 404,
      error: 'Registration not found.',
    };
  }

  const status =
    decision === 'approve'
      ? USER_STATUS_APPROVED
      : USER_STATUS_REJECTED;

  const result = await collection.updateOne(
    {
      _id: objectId,
      role: { $in: [...PUBLIC_REGISTRATION_ROLES] },
    },
    {
      $set: {
        status,
        reviewed_at: now,
        reviewed_by: normalizeAccountEmail(reviewerEmail),
        updated_at: now,
      },
    }
  );

  if (result.matchedCount !== 1) {
    return {
      ok: false,
      status: 409,
      error: 'This registration could not be updated.',
    };
  }

  const updated = await collection.findOne(
    { _id: objectId },
    {
      projection: {
        _id: 1,
        full_name: 1,
        email: 1,
        email_normalized: 1,
        role: 1,
        status: 1,
        created_at: 1,
        updated_at: 1,
      },
    }
  );

  return {
    ok: true,
    account: toSafeAccount(updated),
  };
}

export async function findUserForLogin(db, email, role) {
  await ensureUserIndexes(db).catch(() => {});

  const normalized = normalizeAccountEmail(email);
  const safeRegexPattern = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const query = {
    $or: [
      { email_normalized: normalized },
      { email: normalized },
      { email: { $regex: new RegExp(`^${safeRegexPattern}$`, 'i') } },
      { email_normalized: { $regex: new RegExp(`^${safeRegexPattern}$`, 'i') } },
    ],
  };

  if (role) {
    query.role = role;
  }

  return db.collection(USER_COLLECTION).findOne(
    query,
    {
      projection: {
        _id: 1,
        full_name: 1,
        email: 1,
        email_normalized: 1,
        role: 1,
        status: 1,
        password_hash: 1,
      },
    }
  );
}

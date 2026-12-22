/** @jest-environment node */

import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb';
import {
  createAdminAccount,
  createPendingAccount,
  decideRegistration,
  listRegistrations,
  validateRegistrationPayload,
} from '../lib/users';

const PASSWORD = 'Synthetic-role-password-2026';
const originalAdminEmail = process.env.ADMIN_EMAIL;

function makeUsersCollection({ duplicate = false, account = null } = {}) {
  const documents = [];
  const collection = {
    createIndex: jest.fn().mockResolvedValue('index'),
    insertOne: jest.fn(async (document) => {
      if (duplicate) {
        const error = new Error('duplicate key');
        error.code = 11000;
        throw error;
      }
      document._id = new ObjectId();
      documents.push(document);
      return { insertedId: document._id };
    }),
    countDocuments: jest.fn().mockResolvedValue(account ? 1 : 0),
    find: jest.fn(() => ({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      toArray: jest.fn().mockResolvedValue(account ? [account] : []),
    })),
    findOne: jest.fn().mockResolvedValue(account),
    updateOne: jest.fn().mockResolvedValue({ matchedCount: 1, modifiedCount: 1 }),
  };
  const db = { collection: jest.fn(() => collection) };
  return { db, collection, documents };
}

beforeEach(() => {
  delete process.env.ADMIN_EMAIL;
});

afterAll(() => {
  if (originalAdminEmail === undefined) delete process.env.ADMIN_EMAIL;
  else process.env.ADMIN_EMAIL = originalAdminEmail;
});

describe('account validation and persistence helpers', () => {
  test('validates and normalizes only the minimal registration profile', () => {
    const result = validateRegistrationPayload({
      fullName: '  Synthetic   Client  ',
      email: ' Synthetic.User@Example.Test ',
      password: PASSWORD,
      confirmPassword: PASSWORD,
    });
    expect(result).toEqual({
      ok: true,
      value: { fullName: 'Synthetic Client', email: 'synthetic.user@example.test', password: PASSWORD },
    });
  });

  test.each([
    [{ fullName: 'S', email: 'a@example.test', password: PASSWORD, confirmPassword: PASSWORD }, 'Name must be'],
    [{ fullName: 'Synthetic User', email: 'not-an-email', password: PASSWORD, confirmPassword: PASSWORD }, 'valid email'],
    [{ fullName: 'Synthetic User', email: 'a@example.test', password: 'short', confirmPassword: 'short' }, '12 and 72 bytes'],
    [{ fullName: 'Synthetic User', email: 'a@example.test', password: PASSWORD, confirmPassword: 'different-password' }, 'do not match'],
    [{ fullName: 'Synthetic User', email: 'a@example.test', password: 'x'.repeat(73), confirmPassword: 'x'.repeat(73) }, '12 and 72 bytes'],
    [{ fullName: 'Synthetic User', email: 'a@example.test', password: PASSWORD, confirmPassword: PASSWORD, role: 'admin' }, 'unsupported fields'],
  ])('rejects invalid registration data', (payload, message) => {
    const result = validateRegistrationPayload(payload);
    expect(result.ok).toBe(false);
    expect(result.error).toContain(message);
  });

  test('creates a pending account with a bcrypt hash and a unique normalized email', async () => {
    const { db, collection, documents } = makeUsersCollection();
    const result = await createPendingAccount(db, 'client', {
      fullName: 'Synthetic Client',
      email: 'Client@Example.Test',
      password: PASSWORD,
      confirmPassword: PASSWORD,
    });
    const stored = documents[0];

    expect(result.ok).toBe(true);
    expect(stored).toMatchObject({
      full_name: 'Synthetic Client',
      email: 'client@example.test',
      email_normalized: 'client@example.test',
      role: 'client',
      status: 'pending',
    });
    expect(stored.password_hash).not.toBe(PASSWORD);
    await expect(bcrypt.compare(PASSWORD, stored.password_hash)).resolves.toBe(true);
    expect(JSON.stringify(stored)).not.toContain(PASSWORD);
    expect(result.account).not.toHaveProperty('password_hash');
    expect(collection.createIndex).toHaveBeenCalledWith(
      { email_normalized: 1 },
      { unique: true, name: 'users_email_normalized_unique' }
    );
  });

  test('does not expose a public admin registration path and blocks the configured legacy admin email', async () => {
    const { db, collection } = makeUsersCollection();
    const adminAttempt = await createPendingAccount(db, 'admin', {
      fullName: 'Synthetic Admin', email: 'admin@example.test', password: PASSWORD, confirmPassword: PASSWORD,
    });
    process.env.ADMIN_EMAIL = 'legacy@example.test';
    const collision = await createPendingAccount(db, 'partner', {
      fullName: 'Synthetic Partner', email: 'LEGACY@example.test', password: PASSWORD, confirmPassword: PASSWORD,
    });

    expect(adminAttempt).toMatchObject({ ok: false, status: 400 });
    expect(collision).toMatchObject({ ok: false, status: 409 });
    expect(collection.insertOne).not.toHaveBeenCalled();
  });

  test('returns a generic duplicate-account response when the unique index rejects a second registration', async () => {
    const { db } = makeUsersCollection({ duplicate: true });
    const result = await createPendingAccount(db, 'partner', {
      fullName: 'Synthetic Partner', email: 'duplicate@example.test', password: PASSWORD, confirmPassword: PASSWORD,
    });
    expect(result).toEqual({ ok: false, status: 409, error: 'An account with this email already exists.' });
  });

  test('provisions an active database admin with bcrypt and no public registration status', async () => {
    const { db, documents } = makeUsersCollection();
    const result = await createAdminAccount(db, {
      fullName: 'Synthetic Administrator', email: 'database-admin@example.test', password: PASSWORD,
    });
    expect(result.ok).toBe(true);
    expect(documents[0]).toMatchObject({ role: 'admin', status: 'active' });
    expect(documents[0].password_hash).not.toBe(PASSWORD);
    expect(JSON.stringify(result.account)).not.toContain(PASSWORD);
  });

  test('lists only pending client and partner records without password hashes', async () => {
    const account = {
      _id: new ObjectId(),
      full_name: 'Synthetic Client',
      email: 'client@example.test',
      email_normalized: 'client@example.test',
      role: 'client',
      status: 'pending',
      password_hash: '$2b$12$never-return-this-hash',
      created_at: new Date('2026-11-07T12:00:00.000Z'),
    };
    const { db, collection } = makeUsersCollection({ account });
    const result = await listRegistrations(db, new URLSearchParams('page=1&limit=20'));
    expect(result.ok).toBe(true);
    expect(result.data[0]).toMatchObject({ email: 'client@example.test', role: 'client', status: 'pending' });
    expect(result.data[0]).not.toHaveProperty('password_hash');
    expect(collection.find).toHaveBeenCalledWith(
      { role: { $in: ['client', 'partner'] }, status: 'pending' },
      expect.objectContaining({ projection: expect.not.objectContaining({ password_hash: 1 }) })
    );
  });

  test('approves or rejects only a pending client or partner registration', async () => {
    const account = { _id: new ObjectId(), role: 'partner', status: 'pending' };
    const { db, collection } = makeUsersCollection({ account });
    const result = await decideRegistration(db, account._id.toHexString(), 'approve', 'ADMIN@EXAMPLE.TEST');
    expect(result.ok).toBe(true);
    expect(collection.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({ _id: account._id, status: 'pending', role: { $in: ['client', 'partner'] } }),
      expect.objectContaining({ $set: expect.objectContaining({ status: 'approved', reviewed_by: 'admin@example.test' }) })
    );
    const invalid = await decideRegistration(db, account._id.toHexString(), 'active', 'admin@example.test');
    expect(invalid).toMatchObject({ ok: false, status: 400 });

    const rejectionAccount = { _id: new ObjectId(), role: 'client', status: 'pending' };
    const rejectionDb = makeUsersCollection({ account: rejectionAccount });
    const rejected = await decideRegistration(rejectionDb.db, rejectionAccount._id.toHexString(), 'reject', 'admin@example.test');
    expect(rejected.ok).toBe(true);
    expect(rejectionDb.collection.updateOne).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({ $set: expect.objectContaining({ status: 'rejected' }) })
    );
  });
});

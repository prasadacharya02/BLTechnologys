const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

const { loadEnvConfig } = require('@next/env');
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const { isStagingDatabaseName } = require('./staging-target');
const readline = require('node:readline');

const USER_COLLECTION = 'users';
loadEnvConfig(process.cwd());

function safeError(message) {
  const error = new Error(message);
  error.safeToShow = true;
  return error;
}

function normalizeEmail(value) {
  return value.normalize('NFKC').trim().toLowerCase();
}

function cleanName(value) {
  return value.normalize('NFC').replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ').replace(/\s+/g, ' ').trim();
}

function promptLine(label) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      reject(safeError('Run this command in an interactive terminal.'));
      return;
    }
    const input = readline.createInterface({ input: process.stdin, output: process.stdout });
    input.question(label, (value) => {
      input.close();
      resolve(value);
    });
    input.on('SIGINT', () => {
      input.close();
      reject(safeError('Admin provisioning cancelled.'));
    });
  });
}

function readHidden(label) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      reject(safeError('Run this command in an interactive terminal so the password can be entered without echo.'));
      return;
    }

    let value = '';
    const wasRaw = Boolean(input.isRaw);
    process.stdout.write(label);
    input.setEncoding('utf8');
    input.setRawMode(true);
    input.resume();

    function cleanup() {
      input.removeListener('data', onData);
      input.setRawMode(wasRaw);
      input.pause();
      process.stdout.write('\n');
    }

    function onData(chunk) {
      for (const character of chunk) {
        if (character === '\u0003') {
          cleanup();
          reject(safeError('Admin provisioning cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          cleanup();
          resolve(value);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          value = Array.from(value).slice(0, -1).join('');
          continue;
        }
        if (!/[\u0000-\u001F\u007F-\u009F]/.test(character)) value += character;
      }
    }

    input.on('data', onData);
  });
}

function validateAtlasEnvironment() {
  const uri = process.env.MONGODB_URI?.trim();
  const databaseName = process.env.MONGODB_DB?.trim();
  const authSecret = process.env.AUTH_SECRET || '';
  if (!uri || !databaseName) throw safeError('Set MONGODB_URI and MONGODB_DB in the local environment first.');
  if (!isStagingDatabaseName(databaseName)) {
    throw safeError('Admin provisioning is restricted to a dedicated non-production database with a dev/test/staging marker.');
  }
  if (Buffer.byteLength(authSecret, 'utf8') < 32) throw safeError('Set AUTH_SECRET to at least 32 bytes before provisioning an admin.');

  let parsedUri;
  try {
    parsedUri = new URL(uri);
  } catch {
    throw safeError('MONGODB_URI is not valid. No URI value was printed.');
  }
  if (
    !['mongodb:', 'mongodb+srv:'].includes(parsedUri.protocol) ||
    !parsedUri.hostname.toLowerCase().endsWith('.mongodb.net')
  ) {
    throw safeError('Admin provisioning only runs against a MongoDB Atlas host. No URI value was printed.');
  }
  return { uri, databaseName };
}

async function main() {
  const { uri, databaseName } = validateAtlasEnvironment();
  const fullName = cleanName(await promptLine('Administrator full name: '));
  const email = normalizeEmail(await promptLine('Administrator email: '));
  const password = await readHidden('New admin password (hidden): ');
  const confirmation = await readHidden('Confirm password (hidden): ');

  if (fullName.length < 2 || fullName.length > 100) throw safeError('Name must be between 2 and 100 characters.');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw safeError('Enter a valid email address.');
  if (Buffer.byteLength(password, 'utf8') < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw safeError('Choose a password between 12 and 72 bytes.');
  }
  if (password !== confirmation) throw safeError('Passwords did not match.');
  if (process.env.ADMIN_EMAIL && normalizeEmail(process.env.ADMIN_EMAIL) === email) {
    throw safeError('This email is already configured as the legacy environment-provisioned administrator.');
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 1,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
  try {
    await client.connect();
    const db = client.db(databaseName);
    const users = db.collection(USER_COLLECTION);
    await users.createIndex(
      { email_normalized: 1 },
      { unique: true, name: 'users_email_normalized_unique' }
    );
    await users.createIndex(
      { role: 1, status: 1, created_at: -1 },
      { name: 'users_role_status_created_at' }
    );

    const now = new Date();
    try {
      await users.insertOne({
        full_name: fullName,
        email,
        email_normalized: email,
        role: 'admin',
        status: 'active',
        password_hash: await bcrypt.hash(password, 12),
        created_at: now,
        updated_at: now,
      });
    } catch (error) {
      if (error?.code === 11000) throw safeError('An account with this email already exists. No second account was created.');
      throw error;
    }
    process.stdout.write('Administrator account provisioned. Sign in at /login using the Administrator account type.\n');
  } finally {
    try {
      await client.close();
    } catch {
      // The provisioning result is already known; do not print connection details.
    }
  }
}

main().catch((error) => {
  process.stderr.write(`${error?.safeToShow ? error.message : 'Admin provisioning failed. Atlas/database details and credentials were suppressed.'}\n`);
  process.exitCode = 1;
});

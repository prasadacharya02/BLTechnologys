const { randomUUID } = require('node:crypto');
const { loadEnvConfig } = require('@next/env');
const { MongoClient } = require('mongodb');
const { isStagingDatabaseName } = require('./staging-target');

loadEnvConfig(process.cwd());

const CONTACT_COLLECTION = 'contacts';
const CONFIRM_FLAG = '--confirm-staging-write';

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

function isLocalOrigin(value) {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      ['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname) &&
      url.pathname === '/' &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

async function main() {
  if (!process.argv.includes(CONFIRM_FLAG)) {
    fail(`Refusing to write. Run with ${CONFIRM_FLAG} only after configuring an isolated dev/staging Atlas database.`);
    return;
  }

  const uri = process.env.MONGODB_URI?.trim();
  const databaseName = process.env.MONGODB_DB?.trim();
  const rateLimitSecret = process.env.CONTACT_RATE_LIMIT_SECRET || '';
  if (!uri || !databaseName || Buffer.byteLength(rateLimitSecret, 'utf8') < 32) {
    fail('Smoke test not run: MONGODB_URI, MONGODB_DB and a 32+ byte CONTACT_RATE_LIMIT_SECRET are required. Values were not printed.');
    return;
  }

  let parsedUri;
  try {
    parsedUri = new URL(uri);
  } catch {
    fail('Smoke test not run: MONGODB_URI is not a valid MongoDB URI. No value was printed.');
    return;
  }
  if (
    !['mongodb:', 'mongodb+srv:'].includes(parsedUri.protocol) ||
    !parsedUri.hostname.toLowerCase().endsWith('.mongodb.net')
  ) {
    fail('Smoke test not run: the configured URI host does not look like a MongoDB Atlas host. No value was printed.');
    return;
  }

  if (!isStagingDatabaseName(databaseName)) {
    fail('Smoke test not run: MONGODB_DB must be a dedicated non-production database with a dev/test/staging marker.');
    return;
  }

  const origin = process.env.BLTECH_SMOKE_ORIGIN || 'http://localhost:3001';
  if (!isLocalOrigin(origin)) {
    fail('Smoke test not run: BLTECH_SMOKE_ORIGIN must be a localhost/loopback URL. Remote origins are refused.');
    return;
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
  });
  const submissionId = randomUUID();
  const email = `bltech-smoke-${submissionId}@example.invalid`;
  const name = 'BLTech Synthetic Smoke Test';
  const message = `Synthetic Atlas round-trip verification ${submissionId}`;
  let contacts;
  let testStarted = false;

  try {
    await client.connect();
    const db = client.db(databaseName);
    await db.command({ ping: 1 });
    contacts = db.collection(CONTACT_COLLECTION);

    const collision = await contacts.findOne({ submission_id: submissionId }, { projection: { _id: 1 } });
    if (collision) throw new Error('Synthetic submission ID collision; no request was sent.');

    testStarted = true;
    let response;
    try {
      response = await fetch(`${origin}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: origin,
        },
        body: JSON.stringify({
          submissionId,
          name,
          email,
          phone: '+1 202-555-0100',
          service: 'CCTV',
          message,
        }),
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw new Error('Contact API request failed. Confirm the local Next.js server is running and check configuration.');
    }

    if (response.status !== 201) {
      throw new Error(`Contact API returned HTTP ${response.status}; expected 201. Response body suppressed.`);
    }

    const saved = await contacts.findOne({ submission_id: submissionId });
    if (
      !saved ||
      saved.name !== name ||
      saved.email !== email ||
      saved.message !== message ||
      saved.service !== 'CCTV' ||
      saved.status !== 'new' ||
      !(saved.created_at instanceof Date)
    ) {
      throw new Error('The synthetic Contact submission was not read back with the expected fields.');
    }

    process.stdout.write('PASS: local Contact API returned 201 and the synthetic enquiry was read back from Atlas.\n');
  } catch (error) {
    fail(error instanceof Error ? error.message : 'Atlas smoke test failed. Details suppressed.');
  } finally {
    if (testStarted && contacts) {
      try {
        const saved = await contacts.findOne({ submission_id: submissionId, name, email }, { projection: { _id: 1 } });
        if (saved) {
          const result = await contacts.deleteOne({ _id: saved._id, submission_id: submissionId, name, email });
          if (result.deletedCount !== 1) {
            fail(`Cleanup could not confirm deletion of the synthetic record ${submissionId}. Manually remove only that test record from the isolated staging database.`);
          } else {
            process.stdout.write('PASS: the exact synthetic enquiry was removed from the isolated database.\n');
          }
        }
      } catch {
        fail(`Cleanup failed for synthetic record ${submissionId}. Manually remove only that test record from the isolated staging database; no customer record was targeted.`);
      }
    }

    try {
      await client.close();
    } catch {
      // Preserve the smoke-test result.
    }
  }
}

main().catch(() => {
  fail('Atlas smoke test could not complete. Details and credentials were suppressed.');
});

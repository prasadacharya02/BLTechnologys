const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

const { loadEnvConfig } = require('@next/env');
const { MongoClient } = require('mongodb');
const { isStagingDatabaseName } = require('./staging-target');

loadEnvConfig(process.cwd());

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

async function main() {
  const uri = process.env.MONGODB_URI?.trim();
  const databaseName = process.env.MONGODB_DB?.trim();
  if (!uri || !databaseName) {
    fail('Atlas verification not run: set MONGODB_URI and MONGODB_DB in the local secret environment first.');
    return;
  }
  if (!isStagingDatabaseName(databaseName)) {
    fail('Atlas verification not run: MONGODB_DB must be a dedicated non-production database with a dev/test/staging marker. No connection was attempted.');
    return;
  }

  let parsedUri;
  try {
    parsedUri = new URL(uri);
  } catch {
    fail('Atlas verification not run: MONGODB_URI is not a valid MongoDB URI. No value was printed.');
    return;
  }

  if (
    !['mongodb:', 'mongodb+srv:'].includes(parsedUri.protocol) ||
    !parsedUri.hostname.toLowerCase().endsWith('.mongodb.net')
  ) {
    fail('Atlas verification not run: the configured URI host does not look like a MongoDB Atlas host. No value was printed.');
    return;
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 1,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
  });

  try {
    await client.connect();
    await client.db(databaseName).command({ ping: 1 });
    process.stdout.write('PASS: MongoDB Atlas connection and ping succeeded. No application data was read or written.\n');
  } catch {
    fail('FAIL: Atlas connection/ping failed. Check the Atlas database user, network access list, URI and egress. Details and credentials were suppressed.');
  } finally {
    try {
      await client.close();
    } catch {
      // Do not replace the verification result with a close error.
    }
  }
}

main().catch(() => {
  fail('FAIL: Atlas verification could not complete. Details and credentials were suppressed.');
});

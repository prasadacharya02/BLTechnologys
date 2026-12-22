import 'server-only';

import dns from 'node:dns';

// Force IPv4 lookup order across all Node network calls on Windows / Node 20+
try {
  if (typeof dns.setDefaultResultOrder === 'function') {
    dns.setDefaultResultOrder('ipv4first');
  }
} catch {
  // Ignore if not supported in current environment
}

// Configure reliable DNS servers for SRV resolution
try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1', '1.0.0.1']);
} catch {
  // Ignore if restricted in runtime
}

const CACHE_KEY = Symbol.for('bltech.next.mongo-client-cache');
const globalWithMongo = globalThis;

function getConnectionCache() {
  if (!globalWithMongo[CACHE_KEY]) {
    globalWithMongo[CACHE_KEY] = {
      uri: '',
      clientPromise: null,
      databases: new Map(),
    };
  }

  return globalWithMongo[CACHE_KEY];
}

/**
 * Returns a cached MongoDB database handle.
 */
export async function getDb() {
  const uri = process.env.MONGODB_URI?.trim();
  const databaseName = process.env.MONGODB_DB?.trim();

  if (!uri || !databaseName) {
    throw new Error(
      'MongoDB is not configured. Set the server-only MONGODB_URI and MONGODB_DB variables.'
    );
  }

  const cache = getConnectionCache();

  if (cache.uri && cache.uri !== uri) {
    const previousClientPromise = cache.clientPromise;

    cache.clientPromise = null;
    cache.databases.clear();

    if (previousClientPromise) {
      void previousClientPromise
        .then((client) => client.close())
        .catch(() => {});
    }
  }

  cache.uri = uri;

  if (!cache.clientPromise) {
    const { MongoClient } = await import('mongodb');

    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      retryWrites: true,
      family: 4, // Force IPv4 to prevent Windows Node 22 IPv6 handshake drops
    });

    cache.clientPromise = client.connect().catch(async (error) => {
      console.warn('[MongoDB] Connection unavailable:', error?.name || 'Error');

      cache.clientPromise = null;

      try {
        await client.close();
      } catch {
        // Ignore close error
      }

      throw error;
    });
  }

  const client = await cache.clientPromise;

  if (!cache.databases.has(databaseName)) {
    cache.databases.set(
      databaseName,
      client.db(databaseName)
    );
  }

  return cache.databases.get(databaseName);
}

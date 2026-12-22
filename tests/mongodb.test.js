/** @jest-environment node */

jest.mock('mongodb', () => ({ MongoClient: jest.fn() }));

import { MongoClient } from 'mongodb';
import { getDb } from '../lib/mongodb';

const CACHE_KEY = Symbol.for('bltech.next.mongo-client-cache');
const originalUri = process.env.MONGODB_URI;
const originalDb = process.env.MONGODB_DB;

describe('MongoDB connection utility', () => {
  beforeEach(() => {
    delete globalThis[CACHE_KEY];
    process.env.MONGODB_URI = 'mongodb+srv://test.invalid/example';
    process.env.MONGODB_DB = 'bltech_test';
    jest.clearAllMocks();
    MongoClient.mockReset();
  });

  afterAll(() => {
    delete globalThis[CACHE_KEY];
    if (originalUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = originalUri;
    if (originalDb === undefined) delete process.env.MONGODB_DB;
    else process.env.MONGODB_DB = originalDb;
  });

  test('reuses one connected MongoClient and cached database handle', async () => {
    const database = { collection: jest.fn() };
    const client = {
      connect: jest.fn(),
      db: jest.fn().mockReturnValue(database),
      close: jest.fn(),
    };
    client.connect.mockResolvedValue(client);
    MongoClient.mockImplementation(() => client);

    const first = await getDb();
    const second = await getDb();

    expect(first).toBe(database);
    expect(second).toBe(database);
    expect(MongoClient).toHaveBeenCalledTimes(1);
    expect(client.connect).toHaveBeenCalledTimes(1);
    expect(client.db).toHaveBeenCalledWith('bltech_test');
  });

  test('clears a failed connection promise and allows a later connection retry', async () => {
    const failedClient = {
      connect: jest.fn().mockRejectedValue(new Error('private connection failure')),
      db: jest.fn(),
      close: jest.fn(),
    };
    const workingDatabase = { collection: jest.fn() };
    const workingClient = {
      connect: jest.fn(),
      db: jest.fn().mockReturnValue(workingDatabase),
      close: jest.fn(),
    };
    workingClient.connect.mockResolvedValue(workingClient);
    MongoClient
      .mockImplementationOnce(() => failedClient)
      .mockImplementationOnce(() => workingClient);

    await expect(getDb()).rejects.toThrow('private connection failure');
    await expect(getDb()).resolves.toBe(workingDatabase);
    expect(failedClient.close).toHaveBeenCalledTimes(1);
    expect(MongoClient).toHaveBeenCalledTimes(2);
  });

  test('fails closed when server-only connection settings are missing', async () => {
    delete process.env.MONGODB_URI;
    await expect(getDb()).rejects.toThrow(/server-only MONGODB_URI and MONGODB_DB/);
    expect(MongoClient).not.toHaveBeenCalled();
  });
});

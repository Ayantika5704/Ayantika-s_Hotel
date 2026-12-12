import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from '../configs/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let memoryServer = null;

function maskMongoUri(uri) {
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
}

async function connectWithUri(uri, options = {}) {
  await mongoose.connect(uri, {
    dbName: env.dbName,
    ...options,
  });
}

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // 1. MongoDB Atlas / Explicit MONGODB_URI
  if (env.mongodbUri) {
    const isAtlas = env.mongodbUri.startsWith('mongodb+srv://');
    console.log(
      `[db] Connecting to ${isAtlas ? 'MongoDB Atlas' : 'configured MongoDB'} (${maskMongoUri(env.mongodbUri)})...`
    );
    try {
      await connectWithUri(env.mongodbUri, {
        serverSelectionTimeoutMS: 8000,
      });
      console.log(
        `[db] Connected to ${isAtlas ? 'MongoDB Atlas' : 'MongoDB'} (database: ${env.dbName})`
      );
      return mongoose.connection;
    } catch (err) {
      console.error(
        `[db] Failed to connect to configured MONGODB_URI: ${err.message}. Check your Atlas credentials, Network Access IP allowlist, and URI.`
      );
      throw err;
    }
  }

  // 2. Try local MongoDB with a 2s timeout
  const localUri = 'mongodb://127.0.0.1:27017';
  try {
    console.log('[db] Checking for local MongoDB at mongodb://127.0.0.1:27017...');
    await connectWithUri(localUri, { serverSelectionTimeoutMS: 2000 });
    console.log(`[db] Connected to local MongoDB (database: ${env.dbName})`);
    return mongoose.connection;
  } catch {
    console.log('[db] Local MongoDB unavailable, starting persistent embedded MongoMemoryServer...');
    await mongoose.disconnect().catch(() => {});
  }

  // 3. Persistent embedded MongoMemoryServer fallback
  const dbPath = path.resolve(__dirname, '../../.data/mongodb');
  fs.mkdirSync(dbPath, { recursive: true });

  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });

  const memoryUri = memoryServer.getUri();
  await connectWithUri(memoryUri);
  console.log(`[db] Connected to persistent embedded MongoDB at ${dbPath}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect().catch(() => {});
  if (memoryServer) {
    await memoryServer.stop().catch(() => {});
    memoryServer = null;
  }
}

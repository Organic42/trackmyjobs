import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { env } from './env.js';

const fromServerRoot = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

let localServer;

/**
 * Development fallback: runs a real MongoDB from node_modules and keeps its files in
 * server/.data, so the app works (and remembers data) without installing a database.
 */
async function startLocalMongo() {
  // `npm run install:all` saves the MongoDB binary here. Naming the folder avoids a second
  // download when the server is started from another directory.
  process.env.MONGOMS_DOWNLOAD_DIR ??= fromServerRoot(
    '../node_modules/.cache/mongodb-memory-server',
  );
  const { MongoMemoryServer } = await import('mongodb-memory-server');

  const dbPath = fromServerRoot('.data');
  await mkdir(dbPath, { recursive: true });
  localServer = await MongoMemoryServer.create({
    instance: { dbPath, dbName: 'trackmyjobs', storageEngine: 'wiredTiger' },
  });
  console.log('MONGO_URI not set: using a local development database in server/.data');
  // journal=true waits until each write is on disk. Without it, recent changes are lost when
  // the process is killed, which is how Windows and `node --watch` stop it.
  return `${localServer.getUri('trackmyjobs')}?journal=true`;
}

export async function connectDB() {
  if (!env.mongoUri && env.nodeEnv === 'production') {
    throw new Error('MONGO_URI must be set in production');
  }
  await mongoose.connect(env.mongoUri || (await startLocalMongo()));
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  await localServer?.stop({ doCleanup: false });
}

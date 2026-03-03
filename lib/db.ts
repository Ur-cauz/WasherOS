import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;
let mongoDisabled = false;

let cached = (global as typeof globalThis & {
  mongooseCache?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
}).mongooseCache;

if (!cached) {
  cached = { conn: null, promise: null };
  (global as typeof globalThis & { mongooseCache: typeof cached }).mongooseCache = cached;
}

export const canUseMongo = () => Boolean(MONGODB_URI) && !mongoDisabled;

export async function connectToDatabase() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI not configured');
  }

  if (cached?.conn) {
    return cached.conn;
  }

  if (!cached?.promise) {
    cached!.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  }

  try {
    cached!.conn = await cached!.promise;
    return cached!.conn;
  } catch (error) {
    mongoDisabled = true;
    cached!.promise = null;
    throw error;
  }
}

import dns from 'node:dns';
import mongoose from 'mongoose';

let memoryServerInstance = null;

function isPlaceholderUri(uri) {
  return !uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster-url>');
}

async function connectExternalUri(uri) {
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
  } catch (err) {
    // On some Windows networks, Node's c-ares SRV resolver fails with querySrv ECONNREFUSED against local DNS.
    if (uri.startsWith('mongodb+srv://') && (err.code === 'ECONNREFUSED' || String(err.message).includes('querySrv'))) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000,
      });
    } else {
      throw err;
    }
  }
}

export async function connectDB({ onConnectedSeed } = {}) {
  const envUri = process.env.MONGODB_URI;
  const allowInMemory =
    process.env.NODE_ENV === 'test' ||
    process.env.ALLOW_IN_MEMORY_DB === 'true' ||
    (process.env.NODE_ENV !== 'production' && process.env.ALLOW_IN_MEMORY_DB !== 'false');

  mongoose.set('strictQuery', true);

  if (process.env.NODE_ENV !== 'test' && !isPlaceholderUri(envUri)) {
    try {
      await connectExternalUri(envUri);
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      if (typeof onConnectedSeed === 'function') {
        await onConnectedSeed();
      }
      return { mode: 'external', connected: true };
    } catch (err) {
      console.error('Failed to connect to MONGODB_URI:', err.message);
      if (!allowInMemory) {
        throw err;
      }
    }
  }

  if (allowInMemory) {
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServerInstance = await MongoMemoryServer.create();
      const memUri = memoryServerInstance.getUri();
      await mongoose.connect(memUri);
      console.log('MongoDB connected via local development in-memory server.');
      if (typeof onConnectedSeed === 'function') {
        await onConnectedSeed();
      }
      return { mode: 'memory', connected: true };
    } catch (err) {
      console.error('In-memory MongoDB startup failed:', err.message);
      throw err;
    }
  }

  throw new Error('MONGODB_URI is not configured and ALLOW_IN_MEMORY_DB is disabled.');
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}

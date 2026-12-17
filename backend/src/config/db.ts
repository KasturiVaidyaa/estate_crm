import mongoose from 'mongoose';
import { env } from './env';

let memoryServerInstance: { getUri: () => string; stop: () => Promise<boolean | void> } | null = null;
let usingInMemoryDb = false;

export const isUsingInMemoryDb = (): boolean => usingInMemoryDb;

export const connectDatabase = async (): Promise<void> => {
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 3000,
    });
    usingInMemoryDb = false;
    console.log(`Connected to MongoDB at ${env.mongodbUri}`);
  } catch (err) {
    if (env.nodeEnv !== 'production') {
      console.warn(
        'Local MongoDB not reachable at MONGODB_URI. Starting mongodb-memory-server for local development...'
      );
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const instance = await MongoMemoryServer.create();
      memoryServerInstance = instance;
      const uri = instance.getUri();
      await mongoose.connect(uri);
      usingInMemoryDb = true;
      console.log(`Connected to in-memory MongoDB at ${uri}`);
      return;
    }
    throw err;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
};

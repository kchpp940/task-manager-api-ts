import { connectDB, disconnectDB, getDBStatus } from './db.js';
import { connectRedis, disconnectRedis, getRedisStatus } from './redis.js';

export const bootstrap = async (): Promise<void> => {
  try {
    await connectDB();
    await connectRedis();
  } catch (error) {
    console.error('❌ Bootstrap failed:', error);
    throw error;
  }
};

export const shutdown = async (): Promise<void> => {
  try {
    await disconnectDB();
    await disconnectRedis();
  } catch (error) {
    console.error('❌ Shutdown error:', error);
    throw error;
  }
};

export const getHealthStatus = async (): Promise<{ postgres: boolean; redis: boolean }> => {
  const [postgres, redis] = await Promise.all([getDBStatus(), getRedisStatus()]);
  return { postgres, redis };
};

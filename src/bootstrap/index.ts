import type { Server } from 'node:http';
import { connectDB, disconnectDB } from '../config/db.js';
import { redisClient } from '../config/redis.js';

export const connectServices = async (): Promise<void> => {
  try {
    await connectDB();
    await redisClient.connect();
    console.log('⚡ Redis is ready:', redisClient.isReady());
  } catch (error) {
    console.error('❌ Failed to connect services:', error);
    process.exit(1);
  }
};

export const disconnectServices = async (): Promise<void> => {
  try {
    await disconnectDB();
    await redisClient.disconnect();
    console.log('✅ All services disconnected');
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    throw error;
  }
};

export const setupGracefulShutdown = (server: Server): void => {
  const handleShutdown = async (signal: string) => {
    console.log(`\n${signal} received. Starting graceful shutdown...`);

    server.close(async () => {
      console.log('✅ HTTP server closed');
      try {
        await disconnectServices();
        process.exit(0);
      } catch {
        process.exit(1);
      }
    });

    setTimeout(() => {
      console.error('❌ Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
};

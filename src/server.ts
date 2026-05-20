import express from 'express';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

import { redisClient } from './config/redis.js';
import {
  registerGlobalMiddleware,
  registerErrorHandler,
} from './middlewares/middlewareRegistry.js';
import { registerRoutes } from './routes/index.js';

dotenv.config();

const app = express();
const prisma = new PrismaClient();

registerGlobalMiddleware(app);

if (process.env.NODE_ENV !== 'test') {
  (async () => {
    try {
      await prisma.$connect();
      console.log('✅ PostgreSQL connected');

      await redisClient.connect();
      console.log('⚡ Redis is ready:', redisClient.isReady());
    } catch (error) {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  })();
}

app.get('/health', async (req, res) => {
  res.json({
    status: 'OK',
    timestamp: Date.now(),
    postgres: 'connected',
    redis: redisClient.isReady() ? 'connected' : 'disconnected',
  });
});

registerRoutes(app);

registerErrorHandler(app);

const PORT = process.env.PORT || 3000;
let server: any;

if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Health: http://localhost:${PORT}/health`);
  });

  const gracefulShutdown = async (signal: string) => {
    console.log(`\n${signal} received. Starting graceful shutdown...`);

    server.close(async () => {
      console.log('✅ HTTP server closed');

      try {
        await prisma.$disconnect();
        console.log('✅ Prisma disconnected');

        await redisClient.disconnect();
        console.log('✅ Redis disconnected');

        process.exit(0);
      } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
      }
    });

    setTimeout(() => {
      console.error('❌ Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

export default app;

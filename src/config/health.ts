import type { Request, Response } from 'express';
import { checkDBHealth } from './db.js';
import { redisClient } from './redis.js';

export interface HealthStatus {
  status: 'OK' | 'DEGRADED';
  timestamp: number;
  postgres: 'connected' | 'disconnected';
  redis: 'connected' | 'disconnected';
}

export const getHealthStatus = async (): Promise<HealthStatus> => {
  const isTest = process.env.NODE_ENV === 'test';

  const dbHealth = isTest ? true : await checkDBHealth();
  const redisHealth = isTest ? true : redisClient.isReady();

  const status = dbHealth && redisHealth ? 'OK' : 'DEGRADED';

  return {
    status,
    timestamp: Date.now(),
    postgres: dbHealth ? 'connected' : 'disconnected',
    redis: redisHealth ? 'connected' : 'disconnected',
  };
};

export const healthHandler = async (req: Request, res: Response) => {
  const status = await getHealthStatus();
  res.json(status);
};

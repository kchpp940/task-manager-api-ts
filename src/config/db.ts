// src/config/db.ts
import { PrismaClient } from '@prisma/client';

export type LifecycleState = 'idle' | 'connecting' | 'ready' | 'degraded' | 'shutting_down';

const prisma = new PrismaClient();
let state: LifecycleState = 'idle';

const setState = (newState: LifecycleState): void => {
  state = newState;
};

export const connectDB = async (): Promise<void> => {
  if (state === 'ready' || state === 'connecting') {
    console.log('✅ PostgreSQL already connected or connecting');
    return;
  }

  if (state === 'shutting_down') {
    throw new Error('Cannot connect: database is shutting down');
  }

  setState('connecting');

  try {
    await prisma.$connect();
    setState('ready');
    console.log('✅ PostgreSQL connected successfully!');
  } catch (error: any) {
    setState('degraded');
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};

export const disconnectDB = async (): Promise<void> => {
  if (state === 'idle' || state === 'shutting_down') {
    return;
  }

  setState('shutting_down');

  try {
    await prisma.$disconnect();
    setState('idle');
    console.log('✅ Prisma disconnected');
  } catch (error: any) {
    setState('degraded');
    console.error('❌ Error disconnecting Prisma:', error.message);
    throw error;
  }
};

export const getDBStatus = async (): Promise<boolean> => {
  if (state === 'idle' || state === 'shutting_down') {
    return false;
  }

  if (state === 'connecting') {
    return false;
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    if (state === 'degraded') {
      setState('ready');
      console.log('✅ PostgreSQL recovered from degraded state');
    }
    return true;
  } catch {
    if (state === 'ready') {
      setState('degraded');
      console.warn('⚠️ PostgreSQL connection degraded');
    }
    return false;
  }
};

export const getDBLifecycleState = (): LifecycleState => {
  return state;
};

export default prisma;

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

let isConnected = false;

export const connectDB = async (): Promise<void> => {
  try {
    await prisma.$connect();
    isConnected = true;
    console.log('✅ PostgreSQL connected successfully!');
  } catch (error: any) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await prisma.$disconnect();
    isConnected = false;
    console.log('✅ PostgreSQL disconnected');
  } catch (error: any) {
    console.error('❌ Database disconnection failed:', error.message);
    throw error;
  }
};

export const checkDBHealth = async (): Promise<boolean> => {
  if (!isConnected) return false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
};

export default prisma;

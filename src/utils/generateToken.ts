import jwt from 'jsonwebtoken';
import { getConfig } from '../config/config.js';

const config = getConfig();

interface JWTPayload {
  id: number;
  email: string;
  role: string;
}

export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, config.jwt.secret as string, {
    expiresIn: config.jwt.expire as any,
  });
};

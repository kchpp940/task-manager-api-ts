import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.js';

interface JWTPayload {
  id: number;
  email: string;
  role: string;
}

interface GenerateTokenResult {
  token: string;
  jti: string;
}

export const generateToken = (payload: JWTPayload): GenerateTokenResult => {
  if (!jwtConfig.secret) {
    throw new Error('JWT_SECRET not set in environment');
  }

  const jti = randomUUID();

  const token = jwt.sign(payload, jwtConfig.secret, {
    jwtid: jti,
    expiresIn: jwtConfig.expireIn as jwt.SignOptions['expiresIn'],
  });

  return { token, jti };
};

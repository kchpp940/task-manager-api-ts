import type { Application } from 'express';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';

import { apiLimiter } from './rateLimiter.middleware.js';
import { errorHandler } from './error.middleware.js';

const GLOBAL_MIDDLEWARE_ORDER = [
  'security',
  'cors',
  'compression',
  'bodyParser',
  'urlParser',
  'rateLimiter',
  'logging',
] as const;

const registerSecurity = (app: Application): void => {
  app.use(helmet());
  app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));
};

const registerCors = (app: Application): void => {
  app.use(cors());
};

const registerCompression = (app: Application): void => {
  app.use(compression());
};

const registerBodyParser = (app: Application): void => {
  app.use(express.json({ limit: '50mb' }));
};

const registerUrlParser = (app: Application): void => {
  app.use(express.urlencoded({ extended: true }));
};

const registerRateLimiter = (app: Application): void => {
  if (process.env.NODE_ENV !== 'test') {
    app.use(apiLimiter);
  }
};

const registerLogging = (app: Application): void => {
  if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  } else if (process.env.NODE_ENV === 'production') {
    app.use(morgan('combined'));
  }
};

const REGISTRY: Record<(typeof GLOBAL_MIDDLEWARE_ORDER)[number], (app: Application) => void> = {
  security: registerSecurity,
  cors: registerCors,
  compression: registerCompression,
  bodyParser: registerBodyParser,
  urlParser: registerUrlParser,
  rateLimiter: registerRateLimiter,
  logging: registerLogging,
};

export const registerGlobalMiddleware = (app: Application): void => {
  for (const stage of GLOBAL_MIDDLEWARE_ORDER) {
    REGISTRY[stage](app);
  }
};

export const registerErrorHandler = (app: Application): void => {
  app.use(errorHandler);
};

export { GLOBAL_MIDDLEWARE_ORDER };

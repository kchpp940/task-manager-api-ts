import type { RequestHandler } from 'express';

export const compose = (...handlers: RequestHandler[]): RequestHandler[] => handlers;

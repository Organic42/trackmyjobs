import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

/** Slows down password guessing: 20 failed attempts per IP every 15 minutes. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
  message: { error: { message: 'Too many attempts. Try again in 15 minutes.' } },
});

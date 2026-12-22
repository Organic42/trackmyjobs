import { AppError } from '../utils/AppError.js';

/**
 * Validates req.body against a zod schema and replaces it with the parsed result.
 * Unknown keys are dropped, so clients cannot set internal fields such as `user`.
 */
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || undefined,
      message: issue.message,
    }));
    throw new AppError('Validation failed', 400, details);
  }
  req.body = result.data;
  next();
};

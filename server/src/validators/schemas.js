import { z } from 'zod';
import { STATUSES } from '../domain/status.js';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  email,
  // bcrypt only reads the first 72 bytes, so reject longer passwords instead of silently cutting them.
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

// HTML forms send "" for an empty field. Treat it as "no value" so it clears the field.
const blankToUndefined = z.literal('').transform(() => undefined);

const stipendError = 'Enter a whole number, 0 or more';
const stipend = z.preprocess(
  (value) => {
    if (value === '') return undefined;
    if (typeof value !== 'string') return value;
    return value.trim() === '' ? Number.NaN : Number(value);
  },
  z
    .number({ error: stipendError })
    .int({ error: stipendError })
    .min(0, { error: stipendError })
    .optional(),
);

export const applicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(100),
  role: z.string().trim().min(1, 'Role is required').max(100),
  status: z.enum(STATUSES).optional(),
  location: z.string().trim().max(100).optional(),
  stipend,
  // http(s) only: a "javascript:" link would run code when clicked.
  jobUrl: blankToUndefined
    .or(z.url({ protocol: /^https?$/, error: 'Enter a link starting with http:// or https://' }))
    .optional(),
  appliedDate: blankToUndefined
    .or(z.iso.date('Enter a valid date').transform((value) => new Date(value)))
    .optional(),
  notes: z.string().trim().max(2000).optional(),
});

// For PATCH every field is optional, but at least one must be sent.
export const applicationUpdateSchema = applicationSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Send at least one field to update');

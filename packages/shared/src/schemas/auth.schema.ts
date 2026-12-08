import { z } from 'zod';

export const SignupSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must not exceed 100 characters'),

  email: z.email('Enter a valid email address').trim().toLowerCase().max(254, 'Email is too long'),

  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password must not exceed 128 characters'),
});

export type SignupInput = z.infer<typeof SignupSchema>;

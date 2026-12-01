import { z } from 'zod';

const PASSWORD_REGEX = /^[!-~]+$/;

export const registerSchema = z.object({
  email: z
    .string('Email is required')
    .trim()
    .toLowerCase()
    .pipe(z.email('Invalid email address')),
  password: z
    .string('Password is required')
    .trim()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters')
    .regex(
      PASSWORD_REGEX,
      'Password must contain only English letters, numbers, or special characters (no spaces)',
    ),
});

export type RegisterDto = z.infer<typeof registerSchema>;

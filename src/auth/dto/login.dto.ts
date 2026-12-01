import { z } from 'zod';
import { emailSchema } from './auth.fields.js';

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string('Password is required')
    .trim()
    .min(1, 'Password is required'),
});

export type LoginDto = z.infer<typeof loginSchema>;

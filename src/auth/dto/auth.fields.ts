import { z } from 'zod';

export const emailSchema = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .pipe(z.email('Invalid email address'));

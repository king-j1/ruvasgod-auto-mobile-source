
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your full name.'),

  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9_]{3,20}$/,
      'Username must be 3–20 characters using letters, numbers, or underscores.',
    ),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.'),

  phone: z.string().trim().min(1, 'Please enter your phone number.'),

  password: z
    .string()
    .min(12, 'Password must contain at least 12 characters.')
    .max(200, 'Password must not exceed 200 characters.'),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter your email or username.'),

  password: z.string().min(1, 'Please enter your password.'),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;

import { z } from 'zod';

export const signupSchema = z.object({
  organizationName: z.string().min(2, 'Organization name is required').max(120),
  name: z.string().min(2, 'Full name is required').max(80),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(7, 'Valid phone number is required').max(20).optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100),
  city: z.string().max(60).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Valid email is required'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100),
});

import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Username, email, or phone is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signupSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  full_name: z.string().min(2, 'Full name must be at least 2 characters').max(60),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be 30 characters or less')
    .regex(/^[a-zA-Z0-9._]+$/, 'Username can only contain letters, numbers, periods, and underscores'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const editProfileSchema = z.object({
  full_name: z.string().min(1, 'Name is required').max(60),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9._]+$/),
  bio: z.string().max(150, 'Bio must be 150 characters or less').optional(),
  website: z.string().url('Enter a valid URL').or(z.string().length(0)).optional(),
  gender: z.string().optional(),
});

export const commentSchema = z.object({
  text: z.string().min(1).max(2200),
});

export type LoginForm = z.infer<typeof loginSchema>;
export type SignupForm = z.infer<typeof signupSchema>;
export type EditProfileForm = z.infer<typeof editProfileSchema>;
export type CommentForm = z.infer<typeof commentSchema>;

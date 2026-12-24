import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128),
    confirmPassword: z.string(),
    college: z.string().trim().min(2, 'College is required').max(150),
    branch: z.string().trim().min(1, 'Branch is required').max(50),
    graduationYear: z.coerce.number().int().min(2020).max(2035),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  college: z.string().trim().max(150).optional(),
  branch: z.string().trim().max(50).optional(),
  graduationYear: z.coerce.number().int().min(2020).max(2035).nullable().optional(),
  academicProfile: z
    .object({
      tenthPercentage: z.number().min(0).max(100).nullable().optional(),
      twelfthPercentage: z.number().min(0).max(100).nullable().optional(),
      cgpa: z.number().min(0).max(10).nullable().optional(),
      cgpaScale: z.number().positive().optional(),
      activeBacklogs: z.number().int().min(0).nullable().optional(),
      totalBacklogs: z.number().int().min(0).nullable().optional(),
      skills: z.array(z.string().trim().min(1)).optional(),
    })
    .optional(),
});

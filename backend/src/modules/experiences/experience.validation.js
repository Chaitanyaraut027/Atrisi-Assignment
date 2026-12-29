import { z } from 'zod';

export const createExperienceSchema = z.object({
  companyName: z.string().trim().min(1, 'Company name is required').max(120),
  jobRole: z.string().trim().min(1, 'Job role is required').max(120),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  outcome: z.enum(['SELECTED', 'REJECTED', 'IN_PROGRESS']).default('IN_PROGRESS'),
  experience: z
    .string()
    .trim()
    .min(20, 'Experience details must be at least 20 characters')
    .max(10000),
  tips: z.string().trim().max(2000).optional().default(''),
});

export const listExperiencesQuerySchema = z.object({
  company: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

import { z } from 'zod';
import { env } from '../../config/env.js';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const eligibilityCheckSchema = z.object({
  announcementId: z
    .string({ required_error: 'announcementId is required' })
    .regex(objectIdRegex, 'announcementId must be a valid 24-character hex ID'),
  studentProfile: z.object({
    fullName: z.string().trim().min(1).optional(),
    branch: z.string().trim().min(1).optional(),
    tenthPercentage: z.number().min(0).max(100).nullable().optional(),
    twelfthPercentage: z.number().min(0).max(100).nullable().optional(),
    cgpa: z
      .number()
      .min(0)
      .max(env.CGPA_SCALE || 10)
      .nullable()
      .optional(),
    cgpaScale: z.number().positive().optional(),
    activeBacklogs: z.number().int().min(0).nullable().optional(),
    totalBacklogs: z.number().int().min(0).nullable().optional(),
    skills: z.array(z.string().trim().min(1)).default([]),
    graduationYear: z.number().int().min(2000).max(2035).optional(),
  }),
});

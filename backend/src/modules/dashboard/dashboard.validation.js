import { z } from 'zod';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const announcementIdParamSchema = z.object({
  announcementId: z
    .string()
    .regex(objectIdRegex, 'announcementId must be a valid 24-character hex ID'),
});

export const studentProfileOptionalSchema = z
  .object({
    branch: z.string().trim().min(1).optional(),
    tenthPercentage: z.number().min(0).max(100).nullable().optional(),
    twelfthPercentage: z.number().min(0).max(100).nullable().optional(),
    cgpa: z.number().min(0).max(10).nullable().optional(),
    cgpaScale: z.number().positive().optional(),
    activeBacklogs: z.number().int().min(0).nullable().optional(),
    skills: z.array(z.string().trim().min(1)).default([]),
  })
  .optional();

export const listAnnouncementsQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  jobType: z.enum(['campus', 'offCampus', 'unknown']).optional(),
  branch: z.string().trim().max(50).optional(),
  minCGPA: z.coerce.number().min(0).max(10).optional(),
  eligibilityStatus: z
    .enum(['ELIGIBLE', 'NOT_ELIGIBLE', 'NEEDS_MORE_INFORMATION'])
    .optional(),
  deadlineFrom: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid deadlineFrom date')
    .optional(),
  deadlineTo: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid deadlineTo date')
    .optional(),
  sortBy: z
    .enum(['createdAt', 'deadline', 'companyName'])
    .default('createdAt'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const semanticSearchSchema = z.object({
  query: z
    .string({ required_error: 'Search query is required' })
    .trim()
    .min(2, 'Search query must be at least 2 characters')
    .max(300, 'Search query must not exceed 300 characters'),
  limit: z.number().int().min(1).max(50).default(10),
});

export const recommendationsRequestSchema = z.object({
  studentProfile: studentProfileOptionalSchema,
  limit: z.number().int().min(1).max(50).default(10),
});

export const categorizationOutputSchema = z.object({
  category: z.enum([
    'Software Development',
    'Full Stack Development',
    'Backend Development',
    'Frontend Development',
    'AI/ML',
    'Data Science',
    'Data Analytics',
    'Cloud and DevOps',
    'Cybersecurity',
    'Testing and QA',
    'Other',
    'Unknown',
  ]),
  employmentType: z.enum(['Internship', 'Full-Time', 'Both', 'Unknown']),
  domain: z.string().nullable(),
  experienceLevel: z.string().nullable(),
  technologies: z.array(z.string()),
});

import { z } from 'zod';

export const pastedTextSchema = z.object({
  text: z
    .string({ required_error: 'Announcement text is required' })
    .trim()
    .min(10, 'Announcement text must be at least 10 characters')
    .max(50000, 'Announcement text must not exceed 50,000 characters'),
});

const percentageSchema = z
  .number()
  .min(0, 'Percentage cannot be negative')
  .max(100, 'Percentage cannot exceed 100')
  .nullable();

const cgpaSchema = z
  .number()
  .min(0, 'CGPA cannot be negative')
  .max(10, 'CGPA cannot exceed 10')
  .nullable();

const isoDateOrNullSchema = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'applicationDeadline must be a valid ISO date string',
  })
  .nullable();

const recruitmentRoundSchema = z.object({
  roundNumber: z.number().int().positive(),
  roundName: z.string().min(1),
  description: z.string().nullable(),
  topics: z.array(z.string()),
});

export const extractedAnnouncementSchema = z.object({
  companyName: z.string().nullable(),
  jobRole: z.string().nullable(),
  jobDescription: z.string().nullable(),
  jobType: z.enum(['campus', 'offCampus', 'unknown']),
  location: z.string().nullable(),
  eligibility: z.object({
    minTenthPercentage: percentageSchema,
    minTwelfthPercentage: percentageSchema,
    minCGPA: cgpaSchema,
    allowedBranches: z.array(z.string()),
    backlogsAllowed: z.boolean().nullable(),
    otherRequirements: z.array(z.string()),
  }),
  applicationDeadline: isoDateOrNullSchema,
  recruitmentRounds: z.array(recruitmentRoundSchema),
  requiredSkills: z.array(z.string()),
  additionalInformation: z.array(z.string()),
  missingInformation: z.array(z.string()),
});

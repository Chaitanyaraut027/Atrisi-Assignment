import { z } from 'zod';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const opportunityIdParamSchema = z.object({
  opportunityId: z
    .string()
    .regex(objectIdRegex, 'opportunityId must be a valid 24-character hex ID'),
});

export const analyzeJobTextSchema = z.object({
  jobDescription: z
    .string({ required_error: 'jobDescription is required' })
    .trim()
    .min(20, 'jobDescription must be at least 20 characters')
    .max(50000, 'jobDescription must not exceed 50,000 characters'),
});

export const listOpportunitiesQuerySchema = z.object({
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  employmentType: z
    .enum(['internship', 'full-time', 'part-time', 'contract', 'unknown'])
    .optional(),
  location: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const studentProfileSchema = z.object({
  branch: z.string().trim().min(1).optional(),
  tenthPercentage: z.number().min(0).max(100).nullable().optional(),
  twelfthPercentage: z.number().min(0).max(100).nullable().optional(),
  cgpa: z.number().min(0).max(10).nullable().optional(),
  activeBacklogs: z.number().int().min(0).nullable().optional(),
  educationLevel: z.string().trim().optional(),
  experienceYears: z.number().min(0).max(50).optional(),
  skills: z.array(z.string().trim().min(1)).default([]),
});

export const matchRequestSchema = z.object({
  studentProfile: studentProfileSchema,
});

export const recommendationsRequestSchema = z.object({
  studentProfile: studentProfileSchema,
  preparationDurationDays: z.number().int().min(1).max(180).optional(),
});

export const resumeAnalysisRequestSchema = z.object({
  resumeText: z
    .string({ required_error: 'resumeText is required' })
    .trim()
    .min(30, 'resumeText must be at least 30 characters')
    .max(50000, 'resumeText must not exceed 50,000 characters'),
});

export const jobDescriptionOutputSchema = z.object({
  companyName: z.string().nullable(),
  jobTitle: z.string().nullable(),
  location: z.string().nullable(),
  employmentType: z.enum([
    'internship',
    'full-time',
    'part-time',
    'contract',
    'unknown',
  ]),
  experienceRequirement: z.string().nullable(),
  educationRequirement: z.string().nullable(),
  eligibilityCriteria: z.object({
    minCGPA: z.number().min(0).max(10).nullable(),
    allowedBranches: z.array(z.string()),
    backlogsAllowed: z.boolean().nullable(),
  }),
  requiredSkills: z.array(z.string()),
  preferredSkills: z.array(z.string()),
  responsibilities: z.array(z.string()),
  softSkills: z.array(z.string()),
  applicationDeadline: z.string().nullable(),
  applicationInstructions: z.string().nullable(),
  missingInformation: z.array(z.string()),
});

export const resumeAnalysisOutputSchema = z.object({
  existingRelevantSkills: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  relevantProjectsOrExperience: z.array(z.string()),
  suggestedImprovements: z.array(z.string()),
  disclaimer: z.string(),
});

export const applicationGuidanceOutputSchema = z.object({
  technicalTopicsToRevise: z.array(z.string()),
  interviewQuestionCategories: z.array(z.string()),
  projectExplanationPoints: z.array(z.string()),
  applicationChecklist: z.array(z.string()),
  nextActions: z.array(z.string()),
});

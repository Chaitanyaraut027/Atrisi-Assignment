import { z } from 'zod';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const objectIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid preparation plan ID'),
});

export const generatePreparationSchema = z.object({
  announcementId: z
    .string({ required_error: 'announcementId is required' })
    .regex(objectIdRegex, 'announcementId must be a valid 24-character hex ID'),
  studentProfile: z.object({
    branch: z.string().trim().min(1).optional(),
    cgpa: z.number().min(0).max(10).nullable().optional(),
    skills: z.array(z.string().trim().min(1)).default([]),
  }),
  preparationDurationDays: z.number().int().min(1).max(180).optional(),
});

export const generateQuestionsSchema = z.object({
  announcementId: z
    .string({ required_error: 'announcementId is required' })
    .regex(objectIdRegex, 'announcementId must be a valid 24-character hex ID'),
  topic: z.string().trim().min(1, 'topic is required'),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  questionType: z
    .enum(['TECHNICAL', 'CODING', 'APTITUDE', 'SQL_DBMS', 'PROJECT', 'HR'])
    .default('TECHNICAL'),
  count: z.number().int().min(1).max(15).default(5),
});

export const recruitmentAnalysisOutputSchema = z.object({
  company: z.string().nullable(),
  role: z.string().nullable(),
  recruitmentRounds: z.array(
    z.object({
      roundNumber: z.number().int().positive(),
      roundName: z.string().min(1),
      description: z.string().nullable(),
      importance: z.enum(['HIGH', 'MEDIUM', 'LOW']).default('MEDIUM'),
    })
  ),
  explicitTopics: z.array(
    z.object({
      topic: z.string().min(1),
      category: z.string().min(1),
      relatedRound: z.string().nullable(),
    })
  ),
  inferredTopics: z.array(
    z.object({
      topic: z.string().min(1),
      category: z.string().min(1),
      relatedRound: z.string().nullable(),
    })
  ),
  unknownInformation: z.array(z.string()),
});

export const preparationPlanOutputSchema = z.object({
  tasks: z.array(
    z.object({
      taskTitle: z.string().min(1),
      description: z.string().min(1),
      category: z.string().min(1),
      priority: z.enum(['HIGH', 'MEDIUM', 'LOW']),
      estimatedDuration: z.string().min(1),
      relatedSkill: z.string().nullable(),
      relatedRound: z.string().nullable(),
    })
  ),
});

export const practiceQuestionsOutputSchema = z.object({
  questions: z.array(
    z.object({
      questionText: z.string().min(1),
      questionType: z.enum(['TECHNICAL', 'CODING', 'APTITUDE', 'SQL_DBMS', 'PROJECT', 'HR']),
      difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
      topic: z.string().min(1),
      relatedRound: z.string().nullable(),
      expectedAnswerPoints: z.array(z.string()),
      hints: z.array(z.string()).default([]),
      codingDetails: z
        .object({
          inputFormat: z.string().nullable(),
          outputFormat: z.string().nullable(),
          constraints: z.string().nullable(),
          exampleInput: z.string().nullable(),
          exampleOutput: z.string().nullable(),
        })
        .nullable()
        .optional(),
    })
  ),
});

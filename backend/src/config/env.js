import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().default('dev_access_secret_change_in_production_32chars'),
  JWT_REFRESH_SECRET: z.string().default('dev_refresh_secret_change_in_production_32chars'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  ADMIN_NAME: z.string().optional(),
  ADMIN_EMAIL: z.string().optional(),
  ADMIN_INITIAL_PASSWORD: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),
  GEMINI_EMBEDDING_MODEL: z.string().default('text-embedding-004'),
  SKILL_SIMILARITY_THRESHOLD: z.coerce.number().min(0).max(1).default(0.75),
  CGPA_SCALE: z.coerce.number().positive().default(10),
  PREPARATION_SIMILARITY_THRESHOLD: z.coerce.number().min(0).max(1).default(0.75),
  PREPARATION_WEIGHT_SKILL_GAP: z.coerce.number().min(0).max(1).default(0.35),
  PREPARATION_WEIGHT_ROLE_RELEVANCE: z.coerce.number().min(0).max(1).default(0.25),
  PREPARATION_WEIGHT_ROUND_IMPORTANCE: z.coerce.number().min(0).max(1).default(0.2),
  PREPARATION_WEIGHT_SEMANTIC_MATCH: z.coerce.number().min(0).max(1).default(0.1),
  PREPARATION_WEIGHT_URGENCY: z.coerce.number().min(0).max(1).default(0.1),
  DASHBOARD_SIMILARITY_THRESHOLD: z.coerce.number().min(0).max(1).default(0.7),
  DASHBOARD_WEIGHT_ELIGIBILITY: z.coerce.number().min(0).max(1).default(0.4),
  DASHBOARD_WEIGHT_SKILL_MATCH: z.coerce.number().min(0).max(1).default(0.3),
  DASHBOARD_WEIGHT_ROLE_RELEVANCE: z.coerce.number().min(0).max(1).default(0.2),
  DASHBOARD_WEIGHT_DEADLINE: z.coerce.number().min(0).max(1).default(0.1),
  DASHBOARD_INSIGHTS_CACHE_TTL: z.coerce.number().int().positive().default(300),
  OFFCAMPUS_SIMILARITY_THRESHOLD: z.coerce.number().min(0).max(1).default(0.75),
  OFFCAMPUS_WEIGHT_REQUIRED_SKILLS: z.coerce.number().min(0).max(1).default(0.45),
  OFFCAMPUS_WEIGHT_PREFERRED_SKILLS: z.coerce.number().min(0).max(1).default(0.15),
  OFFCAMPUS_WEIGHT_EDUCATION: z.coerce.number().min(0).max(1).default(0.2),
  OFFCAMPUS_WEIGHT_EXPERIENCE: z.coerce.number().min(0).max(1).default(0.1),
  OFFCAMPUS_WEIGHT_ROLE_RELEVANCE: z.coerce.number().min(0).max(1).default(0.1),
  ML_SERVICE_URL: z.string().default('http://localhost:8001'),
  ML_SERVICE_TIMEOUT_MS: z.coerce.number().int().positive().default(5000),
  ML_SERVICE_API_KEY: z.string().optional(),
  ML_SERVICE_ENABLED: z
    .string()
    .transform((v) => v === 'true')
    .default('true'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  MAX_FILE_SIZE_MB: z.coerce.number().positive().default(10),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

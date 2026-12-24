import { apiRequest } from '../../../lib/api-client';
import type {
  GeneratePreparationResponse,
  GenerateQuestionsResponse,
  QuestionDifficulty,
  QuestionType,
} from '../types/preparation.types';

export async function generatePreparationApi(payload: {
  announcementId: string;
  studentProfile: { branch?: string; cgpa?: number | null; skills: string[] };
  preparationDurationDays?: number;
}): Promise<GeneratePreparationResponse> {
  return apiRequest<GeneratePreparationResponse>('/api/preparation/generate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function generateQuestionsApi(payload: {
  announcementId: string;
  topic: string;
  difficulty: QuestionDifficulty;
  questionType: QuestionType;
  count: number;
}): Promise<GenerateQuestionsResponse> {
  return apiRequest<GenerateQuestionsResponse>('/api/preparation/questions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

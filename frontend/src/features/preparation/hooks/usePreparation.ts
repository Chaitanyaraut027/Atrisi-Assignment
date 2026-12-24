import { useMutation } from '@tanstack/react-query';
import {
  generatePreparationApi,
  generateQuestionsApi,
} from '../services/preparation.service';
import type {
  GeneratePreparationResponse,
  GenerateQuestionsResponse,
  QuestionDifficulty,
  QuestionType,
} from '../types/preparation.types';

export function useGeneratePreparation() {
  return useMutation<
    GeneratePreparationResponse,
    Error,
    {
      announcementId: string;
      studentProfile: { branch?: string; cgpa?: number | null; skills: string[] };
      preparationDurationDays?: number;
    }
  >({
    mutationFn: generatePreparationApi,
  });
}

export function useGenerateQuestions() {
  return useMutation<
    GenerateQuestionsResponse,
    Error,
    {
      announcementId: string;
      topic: string;
      difficulty: QuestionDifficulty;
      questionType: QuestionType;
      count: number;
    }
  >({
    mutationFn: generateQuestionsApi,
  });
}

import { apiRequest } from '../../../lib/api-client';
import type {
  CreateExperienceInput,
  InterviewExperienceItem,
} from '../types/experience.types';

export async function fetchExperiencesApi(
  company = ''
): Promise<InterviewExperienceItem[]> {
  const params = new URLSearchParams({ limit: '30' });
  if (company.trim()) params.set('company', company.trim());
  const res = await apiRequest<{
    success: boolean;
    data: { items: InterviewExperienceItem[] };
  }>(`/api/experiences?${params.toString()}`);
  return res.data.items;
}

export async function createExperienceApi(
  payload: CreateExperienceInput
): Promise<InterviewExperienceItem> {
  const res = await apiRequest<{
    success: boolean;
    data: InterviewExperienceItem;
  }>('/api/experiences', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

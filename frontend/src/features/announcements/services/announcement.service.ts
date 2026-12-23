import { apiRequest } from '../../../lib/api-client';
import type { AnalyzeAnnouncementResponse } from '../types/announcement.types';

export async function analyzeAnnouncementFile(
  file: File
): Promise<AnalyzeAnnouncementResponse> {
  const formData = new FormData();
  formData.append('file', file);

  return apiRequest<AnalyzeAnnouncementResponse>('/api/announcements/analyze', {
    method: 'POST',
    body: formData,
  });
}

export async function analyzeAnnouncementText(
  text: string
): Promise<AnalyzeAnnouncementResponse> {
  return apiRequest<AnalyzeAnnouncementResponse>('/api/announcements/analyze', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

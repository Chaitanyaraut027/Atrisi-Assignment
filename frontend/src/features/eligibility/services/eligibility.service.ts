import { apiRequest } from '../../../lib/api-client';
import type {
  AnnouncementSummary,
  EligibilityCheckResponse,
  StudentProfileInput,
} from '../types/eligibility.types';

interface ListAnnouncementsResponse {
  success: boolean;
  data: {
    items: AnnouncementSummary[];
  };
}

export async function fetchAnnouncementsForEligibility(
  search = ''
): Promise<AnnouncementSummary[]> {
  const params = new URLSearchParams({ limit: '20' });
  if (search.trim()) {
    params.set('search', search.trim());
  }
  const res = await apiRequest<ListAnnouncementsResponse>(
    `/api/dashboard/announcements?${params.toString()}`
  );
  return res.data.items;
}

export async function checkEligibilityApi(
  announcementId: string,
  studentProfile: StudentProfileInput
): Promise<EligibilityCheckResponse> {
  return apiRequest<EligibilityCheckResponse>('/api/eligibility/check', {
    method: 'POST',
    body: JSON.stringify({ announcementId, studentProfile }),
  });
}

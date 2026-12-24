import { apiRequest } from '../../../lib/api-client';
import type {
  DashboardOverviewData,
  ListAnnouncementsData,
  ListAnnouncementsParams,
  RecommendationsData,
  SemanticSearchData,
} from '../types/dashboard.types';

export async function fetchDashboardOverview(): Promise<DashboardOverviewData> {
  const res = await apiRequest<{ success: boolean; data: DashboardOverviewData }>(
    '/api/dashboard/overview'
  );
  return res.data;
}

export async function fetchDashboardAnnouncements(
  params: ListAnnouncementsParams
): Promise<ListAnnouncementsData> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set('search', params.search.trim());
  if (params.company?.trim()) qs.set('company', params.company.trim());
  if (params.role?.trim()) qs.set('role', params.role.trim());
  if (params.jobType) qs.set('jobType', params.jobType);
  if (params.sortBy) qs.set('sortBy', params.sortBy);
  qs.set('page', String(params.page || 1));
  qs.set('limit', String(params.limit || 10));

  const res = await apiRequest<{ success: boolean; data: ListAnnouncementsData }>(
    `/api/dashboard/announcements?${qs.toString()}`
  );
  return res.data;
}

export async function semanticSearchApi(
  query: string,
  limit = 10
): Promise<SemanticSearchData> {
  const res = await apiRequest<{ success: boolean; data: SemanticSearchData }>(
    '/api/dashboard/search',
    {
      method: 'POST',
      body: JSON.stringify({ query, limit }),
    }
  );
  return res.data;
}

export async function fetchRecommendationsApi(
  limit = 5
): Promise<RecommendationsData> {
  const res = await apiRequest<{ success: boolean; data: RecommendationsData }>(
    '/api/dashboard/recommendations',
    {
      method: 'POST',
      body: JSON.stringify({ limit }),
    }
  );
  return res.data;
}

export async function categorizeAnnouncementApi(announcementId: string) {
  return apiRequest<{
    success: boolean;
    data: {
      announcementId: string;
      categorization: { category: string; employmentType: string };
    };
  }>(`/api/dashboard/categorize/${announcementId}`, {
    method: 'POST',
  });
}

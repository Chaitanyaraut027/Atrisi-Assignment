import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  categorizeAnnouncementApi,
  fetchDashboardAnnouncements,
  fetchDashboardOverview,
  fetchRecommendationsApi,
  semanticSearchApi,
} from '../services/dashboard.service';
import type { ListAnnouncementsParams } from '../types/dashboard.types';

export function useDashboardOverview() {
  return useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: fetchDashboardOverview,
  });
}

export function useDashboardAnnouncements(params: ListAnnouncementsParams) {
  return useQuery({
    queryKey: ['dashboard-announcements', params],
    queryFn: () => fetchDashboardAnnouncements(params),
  });
}

export function useSemanticSearch() {
  return useMutation({
    mutationFn: ({ query, limit }: { query: string; limit?: number }) =>
      semanticSearchApi(query, limit),
  });
}

export function useDashboardRecommendations() {
  return useQuery({
    queryKey: ['dashboard-recommendations'],
    queryFn: () => fetchRecommendationsApi(5),
  });
}

export function useCategorizeAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (announcementId: string) =>
      categorizeAnnouncementApi(announcementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-announcements'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
  });
}

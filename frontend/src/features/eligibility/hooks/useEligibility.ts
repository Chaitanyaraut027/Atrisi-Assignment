import { useMutation, useQuery } from '@tanstack/react-query';
import {
  checkEligibilityApi,
  fetchAnnouncementsForEligibility,
} from '../services/eligibility.service';
import type {
  EligibilityCheckResponse,
  StudentProfileInput,
} from '../types/eligibility.types';

export function useAnnouncementsForEligibility(search: string) {
  return useQuery({
    queryKey: ['eligibility-announcements', search],
    queryFn: () => fetchAnnouncementsForEligibility(search),
  });
}

export function useCheckEligibility() {
  return useMutation<
    EligibilityCheckResponse,
    Error,
    { announcementId: string; studentProfile: StudentProfileInput }
  >({
    mutationFn: ({ announcementId, studentProfile }) =>
      checkEligibilityApi(announcementId, studentProfile),
  });
}

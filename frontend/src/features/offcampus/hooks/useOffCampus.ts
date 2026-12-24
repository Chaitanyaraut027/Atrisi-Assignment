import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  analyzeJobTextApi,
  analyzeJobUploadApi,
  analyzeResumeApi,
  getApplicationGuidanceApi,
  listOffCampusOpportunitiesApi,
  matchOffCampusApi,
} from '../services/offcampus.service';

export function useOffCampusOpportunities() {
  return useQuery({
    queryKey: ['offcampus-opportunities'],
    queryFn: listOffCampusOpportunitiesApi,
  });
}

export function useAnalyzeJobDescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { mode: 'text'; text: string } | { mode: 'file'; file: File }) =>
      input.mode === 'text'
        ? analyzeJobTextApi(input.text)
        : analyzeJobUploadApi(input.file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offcampus-opportunities'] });
    },
  });
}

export function useMatchOffCampus() {
  return useMutation({
    mutationFn: ({
      opportunityId,
      studentProfile,
    }: {
      opportunityId: string;
      studentProfile: {
        branch?: string;
        cgpa?: number | null;
        activeBacklogs?: number | null;
        skills: string[];
      };
    }) => matchOffCampusApi(opportunityId, studentProfile),
  });
}

export function useAnalyzeResume() {
  return useMutation({
    mutationFn: ({
      opportunityId,
      resumeText,
    }: {
      opportunityId: string;
      resumeText: string;
    }) => analyzeResumeApi(opportunityId, resumeText),
  });
}

export function useApplicationGuidance() {
  return useMutation({
    mutationFn: (opportunityId: string) =>
      getApplicationGuidanceApi(opportunityId),
  });
}

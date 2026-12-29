import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createExperienceApi,
  fetchExperiencesApi,
} from '../services/experience.service';
import type { CreateExperienceInput } from '../types/experience.types';

export function useExperiences(company: string) {
  return useQuery({
    queryKey: ['interview-experiences', company],
    queryFn: () => fetchExperiencesApi(company),
  });
}

export function useCreateExperience() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateExperienceInput) => createExperienceApi(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview-experiences'] });
    },
  });
}

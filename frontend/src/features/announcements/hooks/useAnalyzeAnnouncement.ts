import { useMutation } from '@tanstack/react-query';
import {
  analyzeAnnouncementFile,
  analyzeAnnouncementText,
} from '../services/announcement.service';
import type { AnalyzeAnnouncementResponse } from '../types/announcement.types';

type AnalyzeInput =
  | { mode: 'file'; file: File }
  | { mode: 'text'; text: string };

export function useAnalyzeAnnouncement() {
  return useMutation<AnalyzeAnnouncementResponse, Error, AnalyzeInput>({
    mutationFn: (input) => {
      if (input.mode === 'file') {
        return analyzeAnnouncementFile(input.file);
      }
      return analyzeAnnouncementText(input.text);
    },
  });
}

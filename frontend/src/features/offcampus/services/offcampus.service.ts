import { apiRequest } from '../../../lib/api-client';
import type {
  ApplicationGuidanceResult,
  CompatibilityResult,
  JobSkillAnalysis,
  OffCampusOpportunity,
  PublicJobItem,
  ResumeAnalysisResult,
} from '../types/offcampus.types';

export async function analyzeJobTextApi(jobDescription: string) {
  return apiRequest<{
    success: boolean;
    data: { opportunity: OffCampusOpportunity; sourceType: string };
  }>('/api/offcampus/analyze-text', {
    method: 'POST',
    body: JSON.stringify({ jobDescription }),
  });
}

export async function analyzeJobUploadApi(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest<{
    success: boolean;
    data: { opportunity: OffCampusOpportunity; sourceType: string };
  }>('/api/offcampus/analyze-upload', {
    method: 'POST',
    body: formData,
  });
}

export async function listOffCampusOpportunitiesApi() {
  const res = await apiRequest<{
    success: boolean;
    data: { items: OffCampusOpportunity[] };
  }>('/api/offcampus?limit=20');
  return res.data.items;
}

export async function matchOffCampusApi(
  opportunityId: string,
  studentProfile: {
    branch?: string;
    cgpa?: number | null;
    activeBacklogs?: number | null;
    skills: string[];
  }
) {
  return apiRequest<{
    success: boolean;
    data: { compatibility: CompatibilityResult; skillAnalysis: JobSkillAnalysis };
  }>(`/api/offcampus/${opportunityId}/match`, {
    method: 'POST',
    body: JSON.stringify({ studentProfile }),
  });
}

export async function analyzeResumeApi(opportunityId: string, resumeText: string) {
  return apiRequest<{ success: boolean; data: ResumeAnalysisResult }>(
    `/api/offcampus/${opportunityId}/resume-analysis`,
    {
      method: 'POST',
      body: JSON.stringify({ resumeText }),
    }
  );
}

export async function getApplicationGuidanceApi(opportunityId: string) {
  return apiRequest<{ success: boolean; data: ApplicationGuidanceResult }>(
    `/api/offcampus/${opportunityId}/application-guidance`,
    { method: 'POST' }
  );
}

export async function fetchPublicJobsApi(filters: {
  search?: string;
  company?: string;
  location?: string;
}): Promise<PublicJobItem[]> {
  const params = new URLSearchParams({ limit: '12' });
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.company?.trim()) params.set('company', filters.company.trim());
  if (filters.location?.trim()) params.set('location', filters.location.trim());

  const res = await apiRequest<{
    success: boolean;
    data: { items: PublicJobItem[] };
  }>(`/api/offcampus/public-jobs?${params.toString()}`);
  return res.data.items;
}

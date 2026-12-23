export interface RecruitmentRound {
  roundNumber: number;
  roundName: string;
  description: string | null;
  topics: string[];
}

export interface AnnouncementEligibility {
  minTenthPercentage: number | null;
  minTwelfthPercentage: number | null;
  minCGPA: number | null;
  allowedBranches: string[];
  backlogsAllowed: boolean | null;
  otherRequirements: string[];
}

export interface ExtractedAnnouncement {
  companyName: string | null;
  jobRole: string | null;
  jobDescription: string | null;
  jobType: 'campus' | 'offCampus' | 'unknown';
  location: string | null;
  eligibility: AnnouncementEligibility;
  applicationDeadline: string | null;
  recruitmentRounds: RecruitmentRound[];
  requiredSkills: string[];
  additionalInformation: string[];
  missingInformation: string[];
}

export interface AnalyzeAnnouncementData {
  announcement: ExtractedAnnouncement;
  sourceType: 'pdf' | 'image' | 'text';
  extractionMethod: string;
}

export interface AnalyzeAnnouncementResponse {
  success: boolean;
  message: string;
  data: AnalyzeAnnouncementData;
}

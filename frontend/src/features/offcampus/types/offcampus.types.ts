export interface OffCampusOpportunity {
  _id?: string;
  companyName: string | null;
  jobTitle: string | null;
  location: string | null;
  employmentType: 'internship' | 'full-time' | 'part-time' | 'contract' | 'unknown';
  experienceRequirement: string | null;
  educationRequirement: string | null;
  eligibilityCriteria?: {
    minCGPA: number | null;
    allowedBranches: string[];
    backlogsAllowed: boolean | null;
  };
  requiredSkills: string[];
  preferredSkills: string[];
  responsibilities: string[];
  softSkills: string[];
  applicationDeadline: string | null;
  applicationInstructions: string | null;
  missingInformation: string[];
  createdAt?: string;
}

export type CompatibilityStatus =
  | 'HIGH_MATCH'
  | 'MODERATE_MATCH'
  | 'LOW_MATCH'
  | 'NEEDS_MORE_INFORMATION'
  | 'NOT_ELIGIBLE';

export interface CompatibilityResult {
  compatibilityScore: number;
  status: CompatibilityStatus;
  eligibilityStatus: string;
  factors: {
    requiredSkillMatch: number;
    preferredSkillMatch: number;
    educationCompatibility: number;
    experienceCompatibility: number;
    roleRelevance: number;
  };
  explanation: string;
}

export interface JobSkillAnalysis {
  strongMatches: Array<{ requiredSkill: string; category: string; similarity: number }>;
  relatedMatches: Array<{ requiredSkill: string; category: string; similarity: number }>;
  missingRequiredSkills: string[];
  missingPreferredSkills: string[];
  matchingMethod: string;
}

export interface ResumeAnalysisResult {
  existingRelevantSkills: string[];
  missingKeywords: string[];
  relevantProjectsOrExperience: string[];
  suggestedImprovements: string[];
  disclaimer: string;
}

export interface ApplicationGuidanceResult {
  technicalTopicsToRevise: string[];
  interviewQuestionCategories: string[];
  projectExplanationPoints: string[];
  applicationChecklist: string[];
  nextActions: string[];
  guidanceMethod: string;
}

export interface PublicJobItem {
  slug: string;
  companyName: string;
  jobTitle: string;
  location: string;
  remote: boolean;
  tags: string[];
  applyUrl: string;
}

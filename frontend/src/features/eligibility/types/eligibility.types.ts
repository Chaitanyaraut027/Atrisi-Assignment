export interface AnnouncementSummary {
  _id: string;
  companyName: string | null;
  jobRole: string | null;
  jobType: 'campus' | 'offCampus' | 'unknown';
  applicationDeadline: string | null;
  eligibility?: {
    minCGPA?: number | null;
    allowedBranches?: string[];
  };
}

export interface StudentProfileInput {
  fullName?: string;
  branch?: string;
  tenthPercentage?: number | null;
  twelfthPercentage?: number | null;
  cgpa?: number | null;
  cgpaScale?: number;
  activeBacklogs?: number | null;
  totalBacklogs?: number | null;
  skills: string[];
  graduationYear?: number;
}

export type EligibilityStatus =
  | 'ELIGIBLE'
  | 'NOT_ELIGIBLE'
  | 'NEEDS_MORE_INFORMATION';

export type CriterionStatus = 'PASSED' | 'FAILED' | 'UNKNOWN';

export interface CriterionResult {
  criterion: string;
  required: string | number | string[] | null;
  actual: string | number | null;
  status: CriterionStatus;
  explanation: string;
}

export interface SkillMatchItem {
  requiredSkill: string;
  matchedStudentSkill?: string;
  relatedStudentSkill?: string;
  similarity: number;
}

export interface TfidfSkillAnalysis {
  matched_skills: Array<{
    required_skill: string;
    matched_student_skill: string;
    similarity: number;
  }>;
  related_skills: Array<{
    required_skill: string;
    matched_student_skill: string;
    similarity: number;
  }>;
  missing_skills: string[];
  matching_method: string;
  disclaimer: string;
}

export interface EligibilityCheckData {
  eligibility: {
    status: EligibilityStatus;
    criteriaResults: CriterionResult[];
    passedCount: number;
    failedCount: number;
    unknownCount: number;
  };
  skillAnalysis: {
    matchingSkills: SkillMatchItem[];
    potentialMatches: SkillMatchItem[];
    missingSkills: string[];
    matchingMethod: string;
  };
  tfidfSkillAnalysis: TfidfSkillAnalysis | null;
  explanation: string;
}

export interface EligibilityCheckResponse {
  success: boolean;
  message: string;
  data: EligibilityCheckData;
}

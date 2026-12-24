export interface DashboardAnnouncement {
  _id: string;
  companyName: string | null;
  jobRole: string | null;
  jobType: 'campus' | 'offCampus' | 'unknown';
  location?: string | null;
  applicationDeadline: string | null;
  requiredSkills: string[];
  eligibility?: {
    minCGPA?: number | null;
    allowedBranches?: string[];
  };
  categorization?: {
    category?: string | null;
    employmentType?: string | null;
    categorizationMethod?: string;
  };
}

export interface DashboardOverviewData {
  statistics: {
    totalAnnouncements: number;
    upcomingOpportunities: number;
    eligibleOpportunities: number | null;
    notEligibleOpportunities: number | null;
    needsMoreInfoOpportunities: number | null;
    personalizedEligibilityEvaluated: boolean;
  };
  upcomingAnnouncements: DashboardAnnouncement[];
  approachingDeadlines: DashboardAnnouncement[];
  recentAnnouncements: DashboardAnnouncement[];
  recommendedActions: string[];
  insights: {
    summary: string;
    highlights: string[];
    insightsMethod: string;
  };
}

export interface ListAnnouncementsParams {
  search?: string;
  company?: string;
  role?: string;
  jobType?: 'campus' | 'offCampus' | 'unknown' | '';
  sortBy?: 'createdAt' | 'deadline' | 'companyName';
  page?: number;
  limit?: number;
}

export interface ListAnnouncementsData {
  items: DashboardAnnouncement[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SemanticSearchResultItem {
  announcement: DashboardAnnouncement;
  similarityScore: number | null;
  matchingMethod: string;
  matchReason: string;
}

export interface SemanticSearchData {
  results: SemanticSearchResultItem[];
  matchingMethod: string;
}

export interface RecommendationItem {
  announcement: DashboardAnnouncement;
  relevanceScore: number | null;
  eligibilityStatus: string;
  eligibilityWarning?: boolean;
  missingSkills: string[];
  explanation: string;
}

export interface RecommendationsData {
  personalized: boolean;
  recommendations: RecommendationItem[];
}

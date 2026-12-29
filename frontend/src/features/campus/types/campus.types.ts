export interface CampusCompanyItem {
  _id: string;
  srNo: number;
  companyName: string;
  primaryTechStack: string[];
  interviewRounds: string[];
  packageLpa: string;
  visitStatus: 'VISITED' | 'UPCOMING';
  probableArrivalDate: string | null;
  branches: string[];
}

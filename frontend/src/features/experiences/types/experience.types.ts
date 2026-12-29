export interface ExperienceAuthor {
  _id: string;
  name: string;
  college?: string;
  branch?: string;
  graduationYear?: number | null;
}

export interface InterviewExperienceItem {
  _id: string;
  userId: ExperienceAuthor | null;
  companyName: string;
  jobRole: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  outcome: 'SELECTED' | 'REJECTED' | 'IN_PROGRESS';
  experience: string;
  tips?: string;
  createdAt: string;
}

export interface CreateExperienceInput {
  companyName: string;
  jobRole: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  outcome: 'SELECTED' | 'REJECTED' | 'IN_PROGRESS';
  experience: string;
  tips?: string;
}

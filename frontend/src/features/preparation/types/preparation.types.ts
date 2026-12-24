export type PriorityLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export interface PrioritizedTopic {
  topic: string;
  category: string;
  priorityScore: number;
  priorityLevel: PriorityLevel;
  reason: string;
  relatedRound: string | null;
  estimatedPrepTime: string;
  relatedSkillGap: string | null;
}

export interface PreparationTask {
  taskTitle: string;
  description: string;
  category: string;
  priority: PriorityLevel;
  estimatedDuration: string;
  relatedSkill: string | null;
  relatedRound: string | null;
}

export interface LearningResource {
  topic: string;
  priorityLevel: PriorityLevel;
  searchQuery: string;
  recommendedPlatforms: string[];
  reason: string;
}

export interface GeneratePreparationData {
  planId?: string;
  company: string | null;
  role: string | null;
  recruitmentRounds: Array<{
    roundNumber: number;
    roundName: string;
    description: string | null;
    importance: PriorityLevel;
  }>;
  skillAnalysis: {
    matchedSkills: Array<{ topic: string; matchedStudentSkill: string; similarity: number }>;
    relatedSkills: Array<{ topic: string; relatedStudentSkill: string; similarity: number }>;
    missingSkills: string[];
    matchingMethod: string;
  };
  prioritizedTopics: PrioritizedTopic[];
  preparationPlan: PreparationTask[];
  resources: LearningResource[];
  generatedAt: string;
}

export interface GeneratePreparationResponse {
  success: boolean;
  message: string;
  data: GeneratePreparationData;
}

export type QuestionDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type QuestionType =
  | 'TECHNICAL'
  | 'CODING'
  | 'APTITUDE'
  | 'SQL_DBMS'
  | 'PROJECT'
  | 'HR';

export interface PracticeQuestion {
  questionText: string;
  questionType: QuestionType;
  difficulty: QuestionDifficulty;
  topic: string;
  relatedRound: string | null;
  expectedAnswerPoints: string[];
  hints: string[];
}

export interface GenerateQuestionsResponse {
  success: boolean;
  message: string;
  data: {
    company: string | null;
    role: string | null;
    topic: string;
    difficulty: QuestionDifficulty;
    questionType: QuestionType;
    questions: PracticeQuestion[];
  };
}

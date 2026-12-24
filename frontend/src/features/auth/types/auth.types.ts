export type UserRole = 'student' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  college?: string;
  branch?: string;
  graduationYear?: number | null;
  academicProfile?: {
    tenthPercentage?: number | null;
    twelfthPercentage?: number | null;
    cgpa?: number | null;
    cgpaScale?: number;
    activeBacklogs?: number | null;
    totalBacklogs?: number | null;
    skills?: string[];
  };
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    accessToken: string;
  };
}

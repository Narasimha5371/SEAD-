
export enum UserRole {
  HR = 'HR',
  PM = 'PM',
  EMPLOYEE = 'EMPLOYEE'
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  ON_HOLD = 'ON_HOLD'
}

export interface Department {
  id: string;
  name: string;
  domain_tags: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department_id: string;
  current_workload: number;
  skills: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  required_skills: string[];
  assigned_department_id: string | null;
  deadline: string;
  status: ProjectStatus;
  created_at: string;
}

export interface Assignment {
  id: string;
  user_id: string;
  project_id: string;
  progress_status: number; // 0-100
  weekly_updates: string[];
}

export interface RecommendationResult {
  employeeId: string;
  fitScore: number;
  reasoning: string;
}


import { Department, User, UserRole, Project, ProjectStatus } from './types';

export const DEPARTMENTS: Department[] = [
  { id: 'dept-1', name: 'Engineering - Frontend', domain_tags: ['React', 'Vue', 'Next.js', 'Tailwind', 'UI/UX'] },
  { id: 'dept-2', name: 'Engineering - Backend', domain_tags: ['Python', 'FastAPI', 'Node.js', 'PostgreSQL', 'Cloud Architecture'] },
  { id: 'dept-3', name: 'Data Science & AI', domain_tags: ['Machine Learning', 'Python', 'NLP', 'PyTorch', 'Data Visualization'] },
  { id: 'dept-4', name: 'Product & Design', domain_tags: ['Figma', 'Product Strategy', 'User Research', 'Wireframing'] },
];

export const INITIAL_USERS: User[] = [
  { id: 'u-1', name: 'Alice Admin', email: 'hr@startup.com', role: UserRole.HR, department_id: 'dept-4', current_workload: 0, skills: ['Recruitment', 'Operations'] },
  { id: 'u-2', name: 'Bob Manager', email: 'pm@startup.com', role: UserRole.PM, department_id: 'dept-1', current_workload: 1, skills: ['Project Management', 'Agile'] },
  { id: 'u-3', name: 'Charlie Dev', email: 'dev@startup.com', role: UserRole.EMPLOYEE, department_id: 'dept-1', current_workload: 1, skills: ['React', 'TypeScript', 'Tailwind'] },
  { id: 'u-4', name: 'Diana Data', email: 'diana@startup.com', role: UserRole.EMPLOYEE, department_id: 'dept-3', current_workload: 0, skills: ['Python', 'NLP', 'Pandas'] },
  { id: 'u-5', name: 'Edward Eng', email: 'edward@startup.com', role: UserRole.EMPLOYEE, department_id: 'dept-2', current_workload: 2, skills: ['Python', 'FastAPI', 'AWS'] },
  { id: 'u-6', name: 'Fiona Front', email: 'fiona@startup.com', role: UserRole.EMPLOYEE, department_id: 'dept-1', current_workload: 0, skills: ['React', 'Next.js', 'Framer Motion'] },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p-1',
    title: 'AI Customer Support Bot',
    description: 'Developing a RAG-based chatbot using LLMs for automated customer queries.',
    required_skills: ['Python', 'NLP', 'FastAPI'],
    assigned_department_id: 'dept-3',
    deadline: '2024-12-31',
    status: ProjectStatus.IN_PROGRESS,
    created_at: new Date().toISOString(),
  }
];

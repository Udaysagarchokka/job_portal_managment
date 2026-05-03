export enum UserRole {
  SEEKER = 'seeker',
  RECRUITER = 'recruiter'
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  company?: string;
}

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  salary: string;
  description: string;
  skills: string;
  deadline: string;
  recruiter_id: number;
  recruiter_name?: string;
  created_at: string;
}

export enum ApplicationStatus {
  PENDING = 'pending',
  SHORTLISTED = 'shortlisted',
  HIRED = 'hired',
  REJECTED = 'rejected'
}

export interface Application {
  id: number;
  job_id: number;
  seeker_id: number;
  resume_path: string;
  status: ApplicationStatus;
  applied_at: string;
  title?: string;
  company?: string;
  seeker_name?: string;
  seeker_email?: string;
}

export type Role = 'admin' | 'developer' | 'designer' | 'manager';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  tasks: Task[];
  joinedAt: Date;
}

export interface Stats {
  totalUsers: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
}

export type SortField = 'name' | 'role' | 'tasks';
export type SortOrder = 'asc' | 'desc';

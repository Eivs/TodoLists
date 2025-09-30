export type Priority = "high" | "medium" | "low";

export type SortBy = "createdAt" | "priority" | "dueDate";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  tags: string[];
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  priority: Priority;
  tags: string;
  dueDate: string;
}

export interface FilterOptions {
  priority?: Priority;
  tag?: string;
  showCompleted: boolean;
}

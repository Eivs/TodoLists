export type Priority = "high" | "medium" | "low";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  tags: string[];
  dueDate: string; // ISO 8601 format: YYYY-MM-DD
  completed: boolean;
  createdAt: number; // timestamp
}

export interface TaskFormData {
  title: string;
  description: string;
  priority: Priority;
  tags: string[];
  dueDate: string;
}

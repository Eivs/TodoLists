export type Priority = "high" | "medium" | "low";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  tags: string[];
  dueDate: string; // YYYY-MM-DD format
  createdAt: string;
  updatedAt: string;
  completed: boolean;
}

export interface TaskFormData {
  title: string;
  description: string;
  priority: Priority;
  tags: string[];
  dueDate: string;
}

export interface TaskFilter {
  search: string;
  priority: Priority | "all";
  tags: string[];
  sortBy: "createdAt" | "dueDate" | "priority";
  sortOrder: "asc" | "desc";
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  dueSoon: number;
}

export interface SmartRecommendations {
  suggestedTags: string[];
  suggestedDueDate: string | null;
}

import { create } from "zustand";
import type { Task } from "@/types/task";

interface TaskStore {
  tasks: Task[];
  searchQuery: string;
  filterPriority: string;
  filterTag: string;
  sortBy: "createdAt" | "priority" | "dueDate";
  sortOrder: "asc" | "desc";

  // Actions
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setFilterPriority: (priority: string) => void;
  setFilterTag: (tag: string) => void;
  setSortBy: (sortBy: "createdAt" | "priority" | "dueDate") => void;
  setSortOrder: (order: "asc" | "desc") => void;
  loadFromLocalStorage: () => void;
  saveToLocalStorage: () => void;
}

const STORAGE_KEY = "intelligent-task-manager";

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  searchQuery: "",
  filterPriority: "all",
  filterTag: "all",
  sortBy: "createdAt",
  sortOrder: "desc",

  addTask: (taskData) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    set((state) => ({ tasks: [...state.tasks, newTask] }));
    get().saveToLocalStorage();
  },

  updateTask: (id, taskData) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...taskData } : task,
      ),
    }));
    get().saveToLocalStorage();
  },

  deleteTask: (id) => {
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    }));
    get().saveToLocalStorage();
  },

  toggleTaskComplete: (id) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    }));
    get().saveToLocalStorage();
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilterPriority: (priority) => set({ filterPriority: priority }),
  setFilterTag: (tag) => set({ filterTag: tag }),
  setSortBy: (sortBy) => set({ sortBy }),
  setSortOrder: (order) => set({ sortOrder: order }),

  loadFromLocalStorage: () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        set({ tasks: parsed.tasks || [] });
      }
    } catch (error) {
      console.error("Failed to load from localStorage:", error);
    }
  },

  saveToLocalStorage: () => {
    try {
      const { tasks } = get();
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks }));
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
    }
  },
}));

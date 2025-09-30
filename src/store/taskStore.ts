import { create } from "zustand";
import type { FilterOptions, SortBy, Task } from "../types/task";

interface TaskState {
  tasks: Task[];
  searchQuery: string;
  filterOptions: FilterOptions;
  sortBy: SortBy;

  // Actions
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setFilterOptions: (options: Partial<FilterOptions>) => void;
  setSortBy: (sortBy: SortBy) => void;
  loadFromLocalStorage: () => void;
  saveToLocalStorage: () => void;
}

const STORAGE_KEY = "intelligent-task-manager";

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  searchQuery: "",
  filterOptions: {
    showCompleted: true,
  },
  sortBy: "createdAt",

  addTask: (task) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      tasks: [...state.tasks, newTask],
    }));
    get().saveToLocalStorage();
  },

  updateTask: (id, updatedFields) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...updatedFields } : task,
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

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setFilterOptions: (options) => {
    set((state) => ({
      filterOptions: { ...state.filterOptions, ...options },
    }));
  },

  setSortBy: (sortBy) => {
    set({ sortBy });
  },

  loadFromLocalStorage: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        set({ tasks: data.tasks || [] });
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

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Priority, Task, TaskFormData } from "@/types/task";

interface TaskStore {
  tasks: Task[];
  searchQuery: string;
  filterPriority: Priority | "all";
  filterTags: string[];
  sortBy: "createdAt" | "priority" | "dueDate";
  sortOrder: "asc" | "desc";

  // Actions
  addTask: (taskData: TaskFormData) => void;
  updateTask: (id: string, taskData: TaskFormData) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setFilterPriority: (priority: Priority | "all") => void;
  setFilterTags: (tags: string[]) => void;
  setSortBy: (sortBy: "createdAt" | "priority" | "dueDate") => void;
  setSortOrder: (order: "asc" | "desc") => void;

  // Computed
  getFilteredTasks: () => Task[];
  getTaskStats: () => { total: number; completed: number; pending: number };
}

const generateId = () =>
  `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const priorityOrder: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      searchQuery: "",
      filterPriority: "all",
      filterTags: [],
      sortBy: "createdAt",
      sortOrder: "desc",

      addTask: (taskData: TaskFormData) => {
        const now = new Date().toISOString();
        const newTask: Task = {
          id: generateId(),
          ...taskData,
          completed: false,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          tasks: [newTask, ...state.tasks],
        }));
      },

      updateTask: (id: string, taskData: TaskFormData) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...taskData, updatedAt: new Date().toISOString() }
              : task,
          ),
        }));
      },

      deleteTask: (id: string) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }));
      },

      toggleTask: (id: string) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  completed: !task.completed,
                  updatedAt: new Date().toISOString(),
                }
              : task,
          ),
        }));
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query });
      },

      setFilterPriority: (priority: Priority | "all") => {
        set({ filterPriority: priority });
      },

      setFilterTags: (tags: string[]) => {
        set({ filterTags: tags });
      },

      setSortBy: (sortBy: "createdAt" | "priority" | "dueDate") => {
        set({ sortBy });
      },

      setSortOrder: (order: "asc" | "desc") => {
        set({ sortOrder: order });
      },

      getFilteredTasks: () => {
        const {
          tasks,
          searchQuery,
          filterPriority,
          filterTags,
          sortBy,
          sortOrder,
        } = get();

        const filtered = tasks.filter((task) => {
          // Search filter
          const matchesSearch =
            searchQuery === "" ||
            task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.description.toLowerCase().includes(searchQuery.toLowerCase());

          // Priority filter
          const matchesPriority =
            filterPriority === "all" || task.priority === filterPriority;

          // Tags filter
          const matchesTags =
            filterTags.length === 0 ||
            filterTags.every((tag) => task.tags.includes(tag));

          return matchesSearch && matchesPriority && matchesTags;
        });

        // Sort tasks
        filtered.sort((a, b) => {
          let aValue: number, bValue: number;

          switch (sortBy) {
            case "priority":
              aValue = priorityOrder[a.priority];
              bValue = priorityOrder[b.priority];
              break;
            case "dueDate":
              aValue = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
              bValue = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
              break;
            default:
              aValue = new Date(a.createdAt).getTime();
              bValue = new Date(b.createdAt).getTime();
              break;
          }

          return sortOrder === "desc" ? bValue - aValue : aValue - bValue;
        });

        return filtered;
      },

      getTaskStats: () => {
        const { tasks } = get();
        const total = tasks.length;
        const completed = tasks.filter((task) => task.completed).length;
        const pending = total - completed;

        return { total, completed, pending };
      },
    }),
    {
      name: "task-storage",
      partialize: (state) => ({ tasks: state.tasks }),
    },
  ),
);

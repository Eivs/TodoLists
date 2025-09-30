import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Task, TaskFilter, TaskFormData, TaskStats } from "@/types/task";

interface TaskStore {
  tasks: Task[];
  filter: TaskFilter;
  isLoading: boolean;

  // Actions
  addTask: (taskData: TaskFormData) => void;
  updateTask: (id: string, taskData: Partial<TaskFormData>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  setFilter: (filter: Partial<TaskFilter>) => void;
  clearCompletedTasks: () => void;

  // Computed values
  getFilteredTasks: () => Task[];
  getTaskStats: () => TaskStats;
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      filter: {
        search: "",
        priority: "all",
        tags: [],
        sortBy: "createdAt",
        sortOrder: "desc",
      },
      isLoading: false,

      addTask: (taskData: TaskFormData) => {
        const newTask: Task = {
          id: crypto.randomUUID(),
          ...taskData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          completed: false,
        };

        set((state) => ({
          tasks: [...state.tasks, newTask],
        }));
      },

      updateTask: (id: string, taskData: Partial<TaskFormData>) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  ...taskData,
                  updatedAt: new Date().toISOString(),
                }
              : task,
          ),
        }));
      },

      deleteTask: (id: string) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }));
      },

      toggleTaskComplete: (id: string) => {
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

      setFilter: (newFilter) => {
        set((state) => ({
          filter: { ...state.filter, ...newFilter },
        }));
      },

      clearCompletedTasks: () => {
        set((state) => ({
          tasks: state.tasks.filter((task) => !task.completed),
        }));
      },

      getFilteredTasks: () => {
        const { tasks, filter } = get();

        let filtered = [...tasks];

        // Apply search filter
        if (filter.search) {
          const searchLower = filter.search.toLowerCase();
          filtered = filtered.filter(
            (task) =>
              task.title.toLowerCase().includes(searchLower) ||
              task.description.toLowerCase().includes(searchLower),
          );
        }

        // Apply priority filter
        if (filter.priority !== "all") {
          filtered = filtered.filter(
            (task) => task.priority === filter.priority,
          );
        }

        // Apply tags filter
        if (filter.tags.length > 0) {
          filtered = filtered.filter((task) =>
            filter.tags.some((tag) => task.tags.includes(tag)),
          );
        }

        // Apply sorting
        filtered.sort((a, b) => {
          let aValue: any;
          let bValue: any;

          switch (filter.sortBy) {
            case "dueDate":
              aValue = a.dueDate;
              bValue = b.dueDate;
              break;
            case "priority": {
              const priorityOrder = { high: 3, medium: 2, low: 1 };
              aValue = priorityOrder[a.priority];
              bValue = priorityOrder[b.priority];
              break;
            }
            default:
              aValue = new Date(a.createdAt).getTime();
              bValue = new Date(b.createdAt).getTime();
              break;
          }

          if (filter.sortOrder === "asc") {
            return aValue > bValue ? 1 : -1;
          } else {
            return aValue < bValue ? 1 : -1;
          }
        });

        return filtered;
      },

      getTaskStats: () => {
        const { tasks } = get();
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const stats: TaskStats = {
          total: tasks.length,
          completed: tasks.filter((task) => task.completed).length,
          pending: tasks.filter((task) => !task.completed).length,
          overdue: tasks.filter(
            (task) => !task.completed && new Date(task.dueDate) < now,
          ).length,
          dueSoon: tasks.filter(
            (task) => !task.completed && new Date(task.dueDate) <= tomorrow,
          ).length,
        };

        return stats;
      },
    }),
    {
      name: "task-storage",
      version: 1,
    },
  ),
);

import { AlertTriangle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TaskCard } from "@/components/TaskCard";
import { TaskForm } from "@/components/TaskForm";
import { useTaskStore } from "@/store/taskStore";
import type { Task } from "@/types/task";
import { isTaskDueSoon } from "@/utils/smartRecommendations";
import "./App.css";

function App() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    searchQuery,
    filterPriority,
    filterTag,
    sortBy,
    sortOrder,
    loadFromLocalStorage,
  } = useTaskStore();

  // 加载数据
  useEffect(() => {
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  // 过滤和排序任务
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks;

    // 搜索过滤
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          task.description.toLowerCase().includes(query),
      );
    }

    // 优先级过滤
    if (filterPriority !== "all") {
      filtered = filtered.filter((task) => task.priority === filterPriority);
    }

    // 标签过滤
    if (filterTag !== "all") {
      filtered = filtered.filter((task) => task.tags.includes(filterTag));
    }

    // 排序
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case "priority": {
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          comparison = priorityOrder[b.priority] - priorityOrder[a.priority];
          break;
        }
        case "dueDate":
          comparison =
            new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          break;
        default:
          comparison = b.createdAt - a.createdAt;
          break;
      }

      return sortOrder === "asc" ? -comparison : comparison;
    });

    return sorted;
  }, [tasks, searchQuery, filterPriority, filterTag, sortBy, sortOrder]);

  // 智能提醒
  const handleSmartAlert = () => {
    const dueSoonTasks = tasks.filter(
      (task) => !task.completed && isTaskDueSoon(task.dueDate),
    );

    if (dueSoonTasks.length > 0) {
      alert(
        `您有 ${dueSoonTasks.length} 个任务即将到期（24小时内）:\n\n${dueSoonTasks
          .map((task) => `• ${task.title} - ${task.dueDate}`)
          .join("\n")}`,
      );

      // 请求通知权限
      if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            new Notification("任务提醒", {
              body: `您有 ${dueSoonTasks.length} 个任务即将到期`,
              icon: "/favicon.ico",
            });
          }
        });
      } else if (
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        new Notification("任务提醒", {
          body: `您有 ${dueSoonTasks.length} 个任务即将到期`,
          icon: "/favicon.ico",
        });
      }
    } else {
      alert("太棒了！您没有即将到期的任务。");
    }
  };

  const handleAddTask = () => {
    setEditingTask(undefined);
    setIsFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleSubmitTask = (taskData: Omit<Task, "id" | "createdAt">) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      addTask(taskData);
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingTask(undefined);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header onAddTask={handleAddTask} onSmartAlert={handleSmartAlert} />

      <main className="container mx-auto px-4 py-6 flex-1">
        {filteredAndSortedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <AlertTriangle className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold mb-2">暂无任务</h2>
            <p className="text-muted-foreground mb-6">
              {tasks.length === 0
                ? '点击上方"添加任务"按钮开始管理您的任务'
                : "没有符合当前筛选条件的任务"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAndSortedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleEditTask}
                onDelete={deleteTask}
                onToggleComplete={toggleTaskComplete}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />

      <TaskForm
        open={isFormOpen}
        onOpenChange={handleFormClose}
        onSubmit={handleSubmitTask}
        initialTask={editingTask}
      />
    </div>
  );
}

export default App;

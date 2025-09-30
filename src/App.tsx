import { Bell } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "./components/EmptyState";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { TaskCard } from "./components/TaskCard";
import { TaskDialog } from "./components/TaskDialog";
import { Alert, AlertDescription } from "./components/ui/alert";
import { useTaskStore } from "./store/taskStore";
import type { Task } from "./types/task";
import { isDueSoon, isOverdue } from "./utils/smartRecommendations";
import {
  filterTasks,
  getAllTags,
  getTaskStats,
  sortTasks,
} from "./utils/taskFilters";

function App() {
  const {
    tasks,
    searchQuery,
    filterOptions,
    sortBy,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    setSearchQuery,
    setFilterOptions,
    setSortBy,
    loadFromLocalStorage,
  } = useTaskStore();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showReminderAlert, setShowReminderAlert] = useState(false);

  // 加载数据
  useEffect(() => {
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  // 请求通知权限
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // 过滤和排序任务
  const filteredAndSortedTasks = useMemo(() => {
    const filtered = filterTasks(tasks, searchQuery, filterOptions);
    return sortTasks(filtered, sortBy);
  }, [tasks, searchQuery, filterOptions, sortBy]);

  // 获取所有标签
  const allTags = useMemo(() => getAllTags(tasks), [tasks]);

  // 获取统计信息
  const stats = useMemo(() => getTaskStats(tasks), [tasks]);

  // 获取即将到期的任务
  const dueSoonTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          !task.completed &&
          (isDueSoon(task.dueDate) || isOverdue(task.dueDate)),
      ),
    [tasks],
  );

  // 打开添加任务对话框
  const handleAddTask = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  // 打开编辑任务对话框
  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  // 提交任务（添加或编辑）
  const handleSubmitTask = (taskData: Omit<Task, "id" | "createdAt">) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      addTask(taskData);
    }
  };

  // 智能提醒
  const handleSmartReminder = () => {
    if (dueSoonTasks.length === 0) {
      alert("太棒了！目前没有即将到期的任务 🎉");
      return;
    }

    setShowReminderAlert(true);

    // 发送浏览器通知
    if ("Notification" in window && Notification.permission === "granted") {
      const overdueCount = dueSoonTasks.filter((task) =>
        isOverdue(task.dueDate),
      ).length;
      const dueSoonCount = dueSoonTasks.length - overdueCount;

      let message = "";
      if (overdueCount > 0) {
        message += `${overdueCount} 个任务已逾期`;
      }
      if (dueSoonCount > 0) {
        if (message) message += "，";
        message += `${dueSoonCount} 个任务即将到期`;
      }

      new Notification("任务提醒", {
        body: message,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
      });
    }

    // 3秒后自动隐藏提醒
    setTimeout(() => {
      setShowReminderAlert(false);
    }, 5000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* 头部导航栏 */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAddTask={handleAddTask}
        onSmartReminder={handleSmartReminder}
        sortBy={sortBy}
        onSortChange={setSortBy}
        filterPriority={filterOptions.priority}
        onFilterPriorityChange={(priority) => setFilterOptions({ priority })}
        filterTag={filterOptions.tag}
        onFilterTagChange={(tag) => setFilterOptions({ tag })}
        allTags={allTags}
        showCompleted={filterOptions.showCompleted}
        onShowCompletedChange={(showCompleted) =>
          setFilterOptions({ showCompleted })
        }
      />

      {/* 主内容区域 */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {/* 智能提醒横幅 */}
        {showReminderAlert && dueSoonTasks.length > 0 && (
          <Alert className="mb-6 border-orange-500 bg-orange-50 dark:bg-orange-950">
            <Bell className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <AlertDescription>
              <div className="font-medium text-orange-900 dark:text-orange-100 mb-2">
                您有 {dueSoonTasks.length} 个任务需要关注：
              </div>
              <ul className="space-y-1 text-sm">
                {dueSoonTasks.slice(0, 5).map((task) => (
                  <li
                    key={task.id}
                    className="text-orange-800 dark:text-orange-200"
                  >
                    • {task.title}
                    {isOverdue(task.dueDate) ? " (已逾期)" : " (即将到期)"}
                  </li>
                ))}
                {dueSoonTasks.length > 5 && (
                  <li className="text-orange-700 dark:text-orange-300">
                    ...还有 {dueSoonTasks.length - 5} 个任务
                  </li>
                )}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* 任务列表 */}
        {filteredAndSortedTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in duration-300">
            {filteredAndSortedTasks.map((task) => (
              <div
                key={task.id}
                className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              >
                <TaskCard
                  task={task}
                  onEdit={handleEditTask}
                  onDelete={deleteTask}
                  onToggleComplete={toggleTaskComplete}
                />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            message={
              searchQuery || filterOptions.priority || filterOptions.tag
                ? "没有找到符合条件的任务，试试调整搜索或过滤条件。"
                : "还没有任务，点击上方的「添加任务」按钮创建您的第一个任务吧！"
            }
          />
        )}
      </main>

      {/* 底部状态栏 */}
      <Footer
        totalTasks={stats.total}
        completedTasks={stats.completed}
        incompleteTasks={stats.incomplete}
      />

      {/* 任务对话框 */}
      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmitTask}
        editTask={editingTask}
      />
    </div>
  );
}

export default App;

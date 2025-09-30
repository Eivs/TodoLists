import { Filter, SortAsc, SortDesc } from "lucide-react";
import { useEffect, useState } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TaskCard } from "@/components/TaskCard";
import { TaskForm } from "@/components/TaskForm";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isTaskDueSoon, isTaskOverdue } from "@/lib/smartRecommendations";
import { useTaskStore } from "@/store/taskStore";
import type { Task, TaskFormData } from "@/types/task";
import "./App.css";

function App() {
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchValue, setSearchValue] = useState("");

  const {
    filter,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    setFilter,
    getFilteredTasks,
    getTaskStats,
  } = useTaskStore();

  // 同步搜索值到store
  useEffect(() => {
    setFilter({ search: searchValue });
  }, [searchValue, setFilter]);

  const filteredTasks = getFilteredTasks();
  const stats = getTaskStats();

  const handleAddTask = () => {
    setEditingTask(null);
    setIsTaskFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskFormOpen(true);
  };

  const handleDeleteTask = (id: string) => {
    if (window.confirm("确定要删除这个任务吗？")) {
      deleteTask(id);
    }
  };

  const handleTaskFormSubmit = (data: TaskFormData) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask(data);
    }
  };

  const handleSmartReminders = () => {
    // 高亮即将到期和已逾期的任务
    const urgentTasks = filteredTasks.filter(
      (task) => isTaskOverdue(task.dueDate) || isTaskDueSoon(task.dueDate),
    );

    if (urgentTasks.length === 0) {
      alert("太好了！没有紧急任务。");
    } else {
      const overdueCount = urgentTasks.filter((task) =>
        isTaskOverdue(task.dueDate),
      ).length;
      const dueSoonCount = urgentTasks.filter(
        (task) => !isTaskOverdue(task.dueDate) && isTaskDueSoon(task.dueDate),
      ).length;

      let message = `发现 ${urgentTasks.length} 个紧急任务：\n`;
      if (overdueCount > 0) message += `• ${overdueCount} 个已逾期\n`;
      if (dueSoonCount > 0) message += `• ${dueSoonCount} 个即将到期`;

      alert(message);
    }
  };

  const handlePriorityFilter = (priority: string) => {
    setFilter({
      priority:
        priority === "all" ? "all" : (priority as "high" | "medium" | "low"),
    });
  };

  const handleSortChange = (sortBy: string) => {
    setFilter({ sortBy: sortBy as "createdAt" | "dueDate" | "priority" });
  };

  const toggleSortOrder = () => {
    setFilter({
      sortOrder: filter.sortOrder === "asc" ? "desc" : "asc",
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* 顶部导航 */}
      <Header
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddTask={handleAddTask}
        onSmartReminders={handleSmartReminders}
      />

      {/* 主体内容 */}
      <main className="flex-1 container px-4 py-6">
        {/* 过滤和排序控件 */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>筛选:</span>
            </div>
            <Select
              value={filter.priority}
              onValueChange={handlePriorityFilter}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部优先级</SelectItem>
                <SelectItem value="high">高优先级</SelectItem>
                <SelectItem value="medium">中优先级</SelectItem>
                <SelectItem value="low">低优先级</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span>排序:</span>
              <Select value={filter.sortBy} onValueChange={handleSortChange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">创建时间</SelectItem>
                  <SelectItem value="dueDate">截止日期</SelectItem>
                  <SelectItem value="priority">优先级</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleSortOrder}
                className="h-8 w-8 p-0"
              >
                {filter.sortOrder === "asc" ? (
                  <SortAsc className="h-4 w-4" />
                ) : (
                  <SortDesc className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* 任务列表 */}
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-muted-foreground text-lg mb-4">
              {searchValue || filter.priority !== "all"
                ? "没有找到匹配的任务"
                : "还没有任务，点击上方按钮添加第一个任务吧！"}
            </div>
            {!searchValue && filter.priority === "all" && (
              <Button onClick={handleAddTask}>添加任务</Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                onToggleComplete={toggleTaskComplete}
                className="animate-fadeIn"
              />
            ))}
          </div>
        )}
      </main>

      {/* 底部状态栏 */}
      <Footer stats={stats} />

      {/* 任务表单对话框 */}
      <TaskForm
        isOpen={isTaskFormOpen}
        onClose={() => setIsTaskFormOpen(false)}
        onSubmit={handleTaskFormSubmit}
        task={editingTask}
      />

      {/* 覆盖Header中的智能提醒按钮功能 */}
    </div>
  );
}

export default App;

import { Plus } from "lucide-react";
import { useState } from "react";
import { SearchFilters } from "@/components/search-filters";
import { SmartReminder } from "@/components/smart-reminder";
import { StatusBar } from "@/components/status-bar";
import { TaskDialog } from "@/components/task-dialog";
import { TaskList } from "@/components/task-list";
import { Button } from "@/components/ui/button";
import { useTaskStore } from "@/stores/taskStore";
import type { Task, TaskFormData } from "@/types/task";

function App() {
  const { addTask, updateTask, getFilteredTasks } = useTaskStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();

  const filteredTasks = getFilteredTasks();

  const handleAddTask = () => {
    setEditingTask(undefined);
    setIsDialogOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsDialogOpen(true);
  };

  const handleSubmitTask = (data: TaskFormData) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask(data);
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingTask(undefined);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航栏 */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-foreground">
                智能任务管理器
              </h1>
              <SmartReminder />
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={handleAddTask}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                添加任务
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* 主体内容 */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 搜索和过滤 */}
          <div className="mb-8">
            <SearchFilters />
          </div>

          {/* 任务列表 */}
          <TaskList tasks={filteredTasks} onEditTask={handleEditTask} />
        </div>
      </main>

      {/* 底部状态栏 */}
      <StatusBar />

      {/* 任务对话框 */}
      <TaskDialog
        open={isDialogOpen}
        onOpenChange={handleDialogOpenChange}
        task={editingTask}
        onSubmit={handleSubmitTask}
      />
    </div>
  );
}

export default App;

import { CheckCircle2, Circle, ListTodo } from "lucide-react";
import { useTaskStore } from "@/store/taskStore";

export function Footer() {
  const tasks = useTaskStore((state) => state.tasks);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 mt-auto">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <ListTodo className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">任务总数：</span>
              <span className="font-bold text-primary">{totalTasks}</span>
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="font-medium">已完成：</span>
              <span className="font-bold text-green-600">{completedTasks}</span>
            </div>

            <div className="flex items-center gap-2">
              <Circle className="h-4 w-4 text-orange-600" />
              <span className="font-medium">未完成：</span>
              <span className="font-bold text-orange-600">{pendingTasks}</span>
            </div>
          </div>

          {totalTasks > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">完成率：</span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-500"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
                <span className="font-bold text-green-600">
                  {completionRate}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

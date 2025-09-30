import { CheckCircle2, Circle, ListTodo } from "lucide-react";

interface FooterProps {
  totalTasks: number;
  completedTasks: number;
  incompleteTasks: number;
}

export function Footer({
  totalTasks,
  completedTasks,
  incompleteTasks,
}: FooterProps) {
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <footer className="sticky bottom-0 w-full border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-wrap items-center justify-center md:justify-between gap-4">
          {/* 统计信息 */}
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">
                任务总数：
                <span className="text-lg font-bold ml-1">{totalTasks}</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium">
                已完成：
                <span className="text-lg font-bold text-green-600 dark:text-green-400 ml-1">
                  {completedTasks}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Circle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <span className="text-sm font-medium">
                未完成：
                <span className="text-lg font-bold text-orange-600 dark:text-orange-400 ml-1">
                  {incompleteTasks}
                </span>
              </span>
            </div>
          </div>

          {/* 完成率 */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">完成率：</span>
            <div className="flex items-center gap-2">
              <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-500"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
              <span className="text-sm font-bold text-green-600 dark:text-green-400 min-w-[3rem]">
                {completionRate}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

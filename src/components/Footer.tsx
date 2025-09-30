import { AlertTriangle, CheckCircle2, Circle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TaskStats } from "@/types/task";

interface FooterProps {
  stats: TaskStats;
  className?: string;
}

export function Footer({ stats, className }: FooterProps) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <footer
      className={cn("border-t bg-background/95 backdrop-blur", className)}
    >
      <div className="container px-4 py-3">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          {/* 左侧统计信息 */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Circle className="h-4 w-4" />
              <span>总任务: {stats.total}</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>已完成: {stats.completed}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-blue-600" />
              <span>待完成: {stats.pending}</span>
            </div>
          </div>

          {/* 右侧警告信息和完成率 */}
          <div className="flex items-center space-x-4">
            {/* 逾期和即将到期提醒 */}
            {(stats.overdue > 0 || stats.dueSoon > 0) && (
              <div className="flex items-center space-x-3">
                {stats.overdue > 0 && (
                  <div className="flex items-center space-x-1 text-red-600 dark:text-red-400">
                    <AlertTriangle className="h-4 w-4" />
                    <span>{stats.overdue} 个已逾期</span>
                  </div>
                )}
                {stats.dueSoon > 0 && (
                  <div className="flex items-center space-x-1 text-yellow-600 dark:text-yellow-400">
                    <Clock className="h-4 w-4" />
                    <span>{stats.dueSoon} 个即将到期</span>
                  </div>
                )}
              </div>
            )}

            {/* 完成率 */}
            <div className="flex items-center space-x-2">
              <span className="text-xs">完成率</span>
              <div className="w-20 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-600 transition-all duration-300 ease-out"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
              <span className="text-xs font-medium">{completionRate}%</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

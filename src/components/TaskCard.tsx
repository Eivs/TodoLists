import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Edit2,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isTaskDueSoon, isTaskOverdue } from "@/lib/smartRecommendations";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
  className?: string;
}

const priorityColors = {
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200",
  medium:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200",
};

const priorityLabels = {
  high: "高",
  medium: "中",
  low: "低",
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
  className,
}: TaskCardProps) {
  const isOverdue = isTaskOverdue(task.dueDate);
  const isDueSoon = isTaskDueSoon(task.dueDate);

  return (
    <div
      className={cn(
        "group relative rounded-lg border bg-card p-4 text-card-foreground shadow-sm transition-all hover:shadow-md",
        task.completed && "opacity-75",
        isOverdue &&
          "border-red-200 bg-red-50/50 dark:border-red-800/50 dark:bg-red-950/20",
        isDueSoon &&
          !isOverdue &&
          "border-yellow-200 bg-yellow-50/50 dark:border-yellow-800/50 dark:bg-yellow-950/20",
        className,
      )}
    >
      {/* 任务头部 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start space-x-3 flex-1 min-w-0">
          {/* 完成状态复选框 */}
          <button
            onClick={() => onToggleComplete(task.id)}
            className={cn(
              "flex-shrink-0 mt-1 transition-colors",
              task.completed
                ? "text-green-600 hover:text-green-700"
                : "text-muted-foreground hover:text-foreground",
            )}
            aria-label={task.completed ? "标记为未完成" : "标记为已完成"}
          >
            {task.completed ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>

          {/* 任务标题和描述 */}
          <div className="flex-1 min-w-0">
            <h3
              className={cn(
                "font-semibold text-base mb-1 truncate",
                task.completed && "line-through text-muted-foreground",
              )}
            >
              {task.title}
            </h3>
            {task.description && (
              <p
                className={cn(
                  "text-sm text-muted-foreground line-clamp-2",
                  task.completed && "line-through",
                )}
              >
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(task)}
            className="h-8 w-8 p-0"
            aria-label="编辑任务"
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(task.id)}
            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            aria-label="删除任务"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* 任务元信息 */}
      <div className="flex items-center justify-between">
        {/* 左侧：优先级和标签 */}
        <div className="flex items-center space-x-2 flex-wrap gap-1">
          <Badge
            variant="outline"
            className={cn("text-xs font-medium", priorityColors[task.priority])}
          >
            {priorityLabels[task.priority]}优先级
          </Badge>

          {task.tags.map((tag, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}

          {/* 紧急提醒 */}
          {(isOverdue || isDueSoon) && (
            <div className="flex items-center space-x-1 text-xs">
              <AlertTriangle
                className={cn(
                  "h-3 w-3",
                  isOverdue ? "text-red-500" : "text-yellow-500",
                )}
              />
              <span
                className={cn(
                  "font-medium",
                  isOverdue
                    ? "text-red-600 dark:text-red-400"
                    : "text-yellow-600 dark:text-yellow-400",
                )}
              >
                {isOverdue ? "已逾期" : "即将到期"}
              </span>
            </div>
          )}
        </div>

        {/* 右侧：截止日期 */}
        <div className="text-xs text-muted-foreground">
          {new Date(task.dueDate).toLocaleDateString("zh-CN", {
            month: "short",
            day: "numeric",
          })}
        </div>
      </div>
    </div>
  );
}

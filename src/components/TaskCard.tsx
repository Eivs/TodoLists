import { AlertCircle, Calendar, Edit2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/task";
import { isTaskDueSoon, isTaskOverdue } from "@/utils/smartRecommendations";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

const priorityConfig = {
  high: {
    label: "高",
    className: "border-red-500 bg-red-50 dark:bg-red-950/20",
    badgeVariant: "destructive" as const,
  },
  medium: {
    label: "中",
    className: "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20",
    badgeVariant: "default" as const,
  },
  low: {
    label: "低",
    className: "border-green-500 bg-green-50 dark:bg-green-950/20",
    badgeVariant: "secondary" as const,
  },
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
}: TaskCardProps) {
  const config = priorityConfig[task.priority];
  const isDueSoon = isTaskDueSoon(task.dueDate);
  const isOverdue = isTaskOverdue(task.dueDate);

  const handleDelete = () => {
    if (window.confirm(`确定要删除任务 "${task.title}" 吗？此操作无法撤销。`)) {
      onDelete(task.id);
    }
  };

  return (
    <Card
      className={cn(
        "transition-all duration-300 hover:shadow-lg border-l-4",
        config.className,
        task.completed && "opacity-60",
        isDueSoon && !task.completed && "ring-2 ring-yellow-500",
        isOverdue && !task.completed && "ring-2 ring-red-500",
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1">
            <Checkbox
              checked={task.completed}
              onCheckedChange={() => onToggleComplete(task.id)}
              aria-label={`标记任务 ${task.title} 为${task.completed ? "未完成" : "完成"}`}
              className="mt-1"
            />
            <div className="flex-1 min-w-0">
              <CardTitle
                className={cn(
                  "text-lg leading-tight break-words",
                  task.completed && "line-through text-muted-foreground",
                )}
              >
                {task.title}
              </CardTitle>
              {task.description && (
                <p
                  className={cn(
                    "mt-1 text-sm text-muted-foreground break-words",
                    task.completed && "line-through",
                  )}
                >
                  {task.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-1 shrink-0">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onEdit(task)}
              aria-label="编辑任务"
              className="h-8 w-8"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleDelete}
              aria-label="删除任务"
              className="h-8 w-8 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-3">
        {/* 标签和优先级 */}
        <div className="flex flex-wrap gap-2">
          <Badge variant={config.badgeVariant}>{config.label}优先级</Badge>
          {task.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>

        {/* 截止日期 */}
        <div
          className={cn(
            "flex items-center gap-2 text-sm",
            isOverdue && !task.completed && "text-red-600 font-semibold",
            isDueSoon && !task.completed && "text-yellow-600 font-semibold",
          )}
        >
          <Calendar className="h-4 w-4" />
          <span>{task.dueDate}</span>
          {isOverdue && !task.completed && (
            <>
              <AlertCircle className="h-4 w-4" />
              <span>已过期</span>
            </>
          )}
          {isDueSoon && !task.completed && !isOverdue && (
            <>
              <AlertCircle className="h-4 w-4" />
              <span>即将到期</span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

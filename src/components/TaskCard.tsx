import { AlertCircle, Clock, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Task } from "../types/task";
import {
  formatDate,
  isDueSoon,
  isOverdue,
} from "../utils/smartRecommendations";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Checkbox } from "./ui/checkbox";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

const priorityConfig = {
  high: {
    label: "高",
    className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  },
  medium: {
    label: "中",
    className:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  },
  low: {
    label: "低",
    className:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  },
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
}: TaskCardProps) {
  const priorityInfo = priorityConfig[task.priority];
  const dueSoon = !task.completed && isDueSoon(task.dueDate);
  const overdue = !task.completed && isOverdue(task.dueDate);

  const handleDelete = () => {
    if (window.confirm("确定要删除这个任务吗？此操作无法撤销。")) {
      onDelete(task.id);
    }
  };

  return (
    <Card
      className={cn(
        "transition-all hover:shadow-md",
        task.completed && "opacity-60",
        dueSoon && "ring-2 ring-orange-500",
        overdue && "ring-2 ring-red-500",
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <Checkbox
              id={`task-${task.id}`}
              checked={task.completed}
              onCheckedChange={() => onToggleComplete(task.id)}
              className="mt-1"
              aria-label={task.completed ? "标记为未完成" : "标记为已完成"}
            />
            <div className="flex-1 space-y-1">
              <label
                htmlFor={`task-${task.id}`}
                className={cn(
                  "text-lg font-semibold cursor-pointer",
                  task.completed && "line-through text-muted-foreground",
                )}
              >
                {task.title}
              </label>
              {task.description && (
                <p
                  className={cn(
                    "text-sm text-muted-foreground",
                    task.completed && "line-through",
                  )}
                >
                  {task.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(task)}
              aria-label="编辑任务"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              aria-label="删除任务"
              className="hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* 优先级和标签 */}
        <div className="flex flex-wrap gap-2 items-center">
          <Badge className={priorityInfo.className}>
            {priorityInfo.label}优先级
          </Badge>
          {task.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>

        {/* 截止日期 */}
        <div className="flex items-center gap-2 text-sm">
          {overdue ? (
            <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4" />
              <span className="font-medium">已逾期</span>
            </div>
          ) : dueSoon ? (
            <div className="flex items-center gap-1 text-orange-600 dark:text-orange-400">
              <Clock className="w-4 h-4" />
              <span className="font-medium">即将到期</span>
            </div>
          ) : (
            <Clock className="w-4 h-4 text-muted-foreground" />
          )}
          <span
            className={cn(
              overdue
                ? "text-red-600 dark:text-red-400 font-medium"
                : dueSoon
                  ? "text-orange-600 dark:text-orange-400 font-medium"
                  : "text-muted-foreground",
            )}
          >
            截止日期：{formatDate(task.dueDate)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

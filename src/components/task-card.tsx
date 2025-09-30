import { Calendar, Edit, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useTaskStore } from "@/stores/taskStore";
import type { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const { deleteTask, toggleTask } = useTaskStore();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      deleteTask(task.id);
    }, 300);
  };

  const handleToggle = () => {
    toggleTask(task.id);
  };

  const priorityColors = {
    high: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800",
    medium:
      "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800",
    low: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800",
  };

  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;

  return (
    <Card
      className={`transition-all duration-300 ${
        isDeleting ? "opacity-0 scale-95" : "opacity-100 scale-100"
      } ${task.completed ? "bg-muted/50" : ""}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={task.completed}
            onCheckedChange={handleToggle}
            className="mt-1"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3
                className={`font-semibold text-lg ${
                  task.completed
                    ? "line-through text-muted-foreground"
                    : "text-foreground"
                }`}
              >
                {task.title}
              </h3>
              <Badge
                variant="outline"
                className={`text-xs font-medium ${priorityColors[task.priority]}`}
              >
                {task.priority === "high" && "高优先级"}
                {task.priority === "medium" && "中优先级"}
                {task.priority === "low" && "低优先级"}
              </Badge>
            </div>

            {task.description && (
              <p
                className={`text-sm text-muted-foreground mb-3 ${
                  task.completed ? "line-through" : ""
                }`}
              >
                {task.description}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {task.dueDate && (
                <div
                  className={`flex items-center gap-1 text-xs ${
                    isOverdue
                      ? "text-red-600 font-medium"
                      : "text-muted-foreground"
                  }`}
                >
                  <Calendar className="w-3 h-3" />
                  {new Date(task.dueDate).toLocaleDateString("zh-CN")}
                  {isOverdue && " (已过期)"}
                </div>
              )}

              {task.tags.length > 0 && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Tag className="w-3 h-3" />
                  <div className="flex flex-wrap gap-1">
                    {task.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 bg-secondary text-secondary-foreground rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(task)}
          disabled={task.completed}
        >
          <Edit className="w-4 h-4" />
          编辑
        </Button>
        <Button variant="destructive" size="sm" onClick={handleDelete}>
          <Trash2 className="w-4 h-4" />
          删除
        </Button>
      </CardFooter>
    </Card>
  );
}

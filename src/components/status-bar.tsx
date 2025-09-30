import { CheckCircle, Clock, ListTodo } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTaskStore } from "@/stores/taskStore";

export function StatusBar() {
  const { getTaskStats } = useTaskStore();
  const { total, completed, pending } = getTaskStats();

  if (total === 0) {
    return null;
  }

  return (
    <div className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">任务总数</span>
              <Badge variant="secondary">{total}</Badge>
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium">已完成</span>
              <Badge
                variant="secondary"
                className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
              >
                {completed}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-600" />
              <span className="text-sm font-medium">待完成</span>
              <Badge
                variant="secondary"
                className="bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300"
              >
                {pending}
              </Badge>
            </div>
          </div>

          {total > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-600 transition-all duration-300"
                  style={{
                    width: `${total === 0 ? 0 : (completed / total) * 100}%`,
                  }}
                />
              </div>
              <span className="text-sm text-muted-foreground">
                {Math.round((completed / total) * 100)}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

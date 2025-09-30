import { FileQuestion } from "lucide-react";

interface EmptyStateProps {
  message?: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <FileQuestion className="w-24 h-24 text-muted-foreground/50 mb-4" />
      <h3 className="text-xl font-semibold text-muted-foreground mb-2">
        没有找到任务
      </h3>
      <p className="text-sm text-muted-foreground text-center max-w-md">
        {message || "点击上方的「添加任务」按钮创建您的第一个任务吧！"}
      </p>
    </div>
  );
}

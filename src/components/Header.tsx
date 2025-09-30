import { Bell, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface HeaderProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onAddTask: () => void;
  onSmartReminders?: () => void;
  className?: string;
}

export function Header({
  searchValue,
  onSearchChange,
  onAddTask,
  onSmartReminders,
  className,
}: HeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className,
      )}
    >
      <div className="container flex h-16 items-center justify-between px-4">
        {/* 应用标题 */}
        <div className="flex items-center space-x-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-sm font-bold">✓</span>
          </div>
          <h1 className="text-xl font-bold text-foreground">智能任务管理器</h1>
        </div>

        {/* 搜索框 */}
        <div className="flex-1 max-w-md mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索任务..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 pr-4"
              aria-label="搜索任务"
            />
          </div>
        </div>

        {/* 右侧按钮组 */}
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onSmartReminders}
            aria-label="智能提醒"
          >
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline ml-2">提醒</span>
          </Button>

          <Button onClick={onAddTask} size="sm" aria-label="添加任务">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline ml-2">添加任务</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

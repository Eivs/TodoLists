import { Bell, Plus, Search } from "lucide-react";
import type { Priority, SortBy } from "../types/task";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAddTask: () => void;
  onSmartReminder: () => void;
  sortBy: SortBy;
  onSortChange: (sortBy: SortBy) => void;
  filterPriority?: Priority;
  onFilterPriorityChange: (priority?: Priority) => void;
  filterTag?: string;
  onFilterTagChange: (tag?: string) => void;
  allTags: string[];
  showCompleted: boolean;
  onShowCompletedChange: (show: boolean) => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  onAddTask,
  onSmartReminder,
  sortBy,
  onSortChange,
  filterPriority,
  onFilterPriorityChange,
  filterTag,
  onFilterTagChange,
  allTags,
  showCompleted,
  onShowCompletedChange,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        {/* 标题和添加按钮 */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              智能任务管理器
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              高效管理您的日常任务
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={onSmartReminder} variant="outline" size="lg">
              <Bell className="w-5 h-5 mr-2" />
              智能提醒
            </Button>
            <Button onClick={onAddTask} size="lg">
              <Plus className="w-5 h-5 mr-2" />
              添加任务
            </Button>
          </div>
        </div>

        {/* 搜索和过滤区域 */}
        <div className="flex flex-col md:flex-row gap-3">
          {/* 搜索框 */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索任务标题、描述或标签..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
              aria-label="搜索任务"
            />
          </div>

          {/* 排序 */}
          <Select
            value={sortBy}
            onValueChange={(value: SortBy) => onSortChange(value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="排序方式" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">按创建时间</SelectItem>
              <SelectItem value="priority">按优先级</SelectItem>
              <SelectItem value="dueDate">按截止日期</SelectItem>
            </SelectContent>
          </Select>

          {/* 优先级过滤 */}
          <Select
            value={filterPriority || "all"}
            onValueChange={(value) =>
              onFilterPriorityChange(
                value === "all" ? undefined : (value as Priority),
              )
            }
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="优先级" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部优先级</SelectItem>
              <SelectItem value="high">高优先级</SelectItem>
              <SelectItem value="medium">中优先级</SelectItem>
              <SelectItem value="low">低优先级</SelectItem>
            </SelectContent>
          </Select>

          {/* 标签过滤 */}
          <Select
            value={filterTag || "all"}
            onValueChange={(value) =>
              onFilterTagChange(value === "all" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="标签" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部标签</SelectItem>
              {allTags.map((tag) => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* 显示已完成 */}
          <Select
            value={showCompleted ? "show" : "hide"}
            onValueChange={(value) => onShowCompletedChange(value === "show")}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="已完成" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="show">显示已完成</SelectItem>
              <SelectItem value="hide">隐藏已完成</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  );
}

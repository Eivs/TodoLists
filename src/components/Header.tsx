import { Bell, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTaskStore } from "@/store/taskStore";

interface HeaderProps {
  onAddTask: () => void;
  onSmartAlert: () => void;
}

export function Header({ onAddTask, onSmartAlert }: HeaderProps) {
  const {
    searchQuery,
    setSearchQuery,
    filterPriority,
    setFilterPriority,
    filterTag,
    setFilterTag,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    tasks,
  } = useTaskStore();

  // 获取所有唯一的标签
  const allTags = Array.from(
    new Set(tasks.flatMap((task) => task.tags)),
  ).sort();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 space-y-4">
        {/* 第一行：标题和添加按钮 */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              智能任务管理器
            </h1>
            <p className="text-sm text-muted-foreground">
              高效管理您的日常任务
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={onSmartAlert} variant="outline" size="icon">
              <Bell className="h-4 w-4" />
              <span className="sr-only">智能提醒</span>
            </Button>
            <Button onClick={onAddTask}>
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">添加任务</span>
              <span className="sm:hidden">添加</span>
            </Button>
          </div>
        </div>

        {/* 第二行：搜索和过滤 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* 搜索框 */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索任务标题或描述..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* 优先级过滤 */}
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger>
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
          <Select value={filterTag} onValueChange={setFilterTag}>
            <SelectTrigger>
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

          {/* 排序 */}
          <div className="flex gap-2">
            <Select
              value={sortBy}
              onValueChange={(v) =>
                setSortBy(v as "createdAt" | "priority" | "dueDate")
              }
            >
              <SelectTrigger className="flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">创建时间</SelectItem>
                <SelectItem value="priority">优先级</SelectItem>
                <SelectItem value="dueDate">截止日期</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={sortOrder}
              onValueChange={(v) => setSortOrder(v as "asc" | "desc")}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">↓</SelectItem>
                <SelectItem value="asc">↑</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </header>
  );
}

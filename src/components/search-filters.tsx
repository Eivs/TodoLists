import { Filter, Search, SortAsc, SortDesc, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTaskStore } from "@/stores/taskStore";

export function SearchFilters() {
  const {
    searchQuery,
    filterPriority,
    filterTags,
    sortBy,
    sortOrder,
    setSearchQuery,
    setFilterPriority,
    setFilterTags,
    setSortBy,
    setSortOrder,
    tasks,
  } = useTaskStore();

  // 获取所有唯一的标签
  const allTags = [...new Set(tasks.flatMap((task) => task.tags))];

  const clearFilters = () => {
    setSearchQuery("");
    setFilterPriority("all");
    setFilterTags([]);
  };

  const toggleTag = (tag: string) => {
    if (filterTags.includes(tag)) {
      setFilterTags(filterTags.filter((t) => t !== tag));
    } else {
      setFilterTags([...filterTags, tag]);
    }
  };

  const hasActiveFilters =
    searchQuery || filterPriority !== "all" || filterTags.length > 0;

  return (
    <div className="space-y-4">
      {/* 搜索框 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="搜索任务..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* 过滤和排序 */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* 优先级过滤 */}
        <div className="flex-1">
          <Select
            value={filterPriority}
            onValueChange={(value: "high" | "medium" | "low" | "all") =>
              setFilterPriority(value)
            }
          >
            <SelectTrigger>
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="过滤优先级" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">所有优先级</SelectItem>
              <SelectItem value="high">高优先级</SelectItem>
              <SelectItem value="medium">中优先级</SelectItem>
              <SelectItem value="low">低优先级</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 排序 */}
        <div className="flex-1">
          <Select
            value={sortBy}
            onValueChange={(value: "createdAt" | "priority" | "dueDate") =>
              setSortBy(value)
            }
          >
            <SelectTrigger>
              {sortOrder === "asc" ? (
                <SortAsc className="w-4 h-4 mr-2" />
              ) : (
                <SortDesc className="w-4 h-4 mr-2" />
              )}
              <SelectValue placeholder="排序方式" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">创建时间</SelectItem>
              <SelectItem value="priority">优先级</SelectItem>
              <SelectItem value="dueDate">截止日期</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 排序顺序 */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          title={sortOrder === "asc" ? "升序" : "降序"}
        >
          {sortOrder === "asc" ? (
            <SortAsc className="w-4 h-4" />
          ) : (
            <SortDesc className="w-4 h-4" />
          )}
        </Button>

        {/* 清除过滤 */}
        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={clearFilters}>
            <X className="w-4 h-4 mr-1" />
            清除
          </Button>
        )}
      </div>

      {/* 标签过滤 */}
      {allTags.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-muted-foreground">
            按标签过滤:
          </div>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <Badge
                key={tag}
                variant={filterTags.includes(tag) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary/80"
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* 活动过滤显示 */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
          {searchQuery && (
            <Badge variant="secondary">搜索: "{searchQuery}"</Badge>
          )}
          {filterPriority !== "all" && (
            <Badge variant="secondary">
              优先级: {filterPriority === "high" && "高"}
              {filterPriority === "medium" && "中"}
              {filterPriority === "low" && "低"}
            </Badge>
          )}
          {filterTags.map((tag) => (
            <Badge key={tag} variant="secondary">
              标签: {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

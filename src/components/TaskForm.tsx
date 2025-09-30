import { Lightbulb, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { generateSmartRecommendations } from "@/lib/smartRecommendations";
import type { Priority, Task, TaskFormData } from "@/types/task";

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => void;
  task?: Task | null;
}

const priorityOptions: { value: Priority; label: string }[] = [
  { value: "high", label: "高优先级" },
  { value: "medium", label: "中优先级" },
  { value: "low", label: "低优先级" },
];

export function TaskForm({ isOpen, onClose, onSubmit, task }: TaskFormProps) {
  const [formData, setFormData] = useState<TaskFormData>({
    title: "",
    description: "",
    priority: "medium",
    tags: [],
    dueDate: "",
  });

  const [tagInput, setTagInput] = useState("");
  const [recommendations, setRecommendations] = useState<{
    suggestedTags: string[];
    suggestedDueDate: string | null;
  }>({ suggestedTags: [], suggestedDueDate: null });

  // 重置表单数据
  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      priority: "medium",
      tags: [],
      dueDate: "",
    });
    setTagInput("");
    setRecommendations({ suggestedTags: [], suggestedDueDate: null });
  };

  // 当对话框打开或任务变化时，更新表单数据
  useEffect(() => {
    if (isOpen) {
      if (task) {
        setFormData({
          title: task.title,
          description: task.description,
          priority: task.priority,
          tags: [...task.tags],
          dueDate: task.dueDate,
        });
      } else {
        resetForm();
      }
    }
  }, [task, isOpen, resetForm]);

  // 生成智能推荐
  useEffect(() => {
    if (formData.title || formData.description) {
      const recs = generateSmartRecommendations(
        formData.title,
        formData.description,
      );
      setRecommendations(recs);
    }
  }, [formData.title, formData.description]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 基本验证
    if (!formData.title.trim()) {
      alert("任务标题不能为空");
      return;
    }

    if (!formData.dueDate) {
      alert("请选择截止日期");
      return;
    }

    onSubmit(formData);
    onClose();
    resetForm();
  };

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim();
    if (trimmedTag && !formData.tags.includes(trimmedTag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, trimmedTag],
      }));
    }
    setTagInput("");
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const applySuggestedTag = (tag: string) => {
    addTag(tag);
    setRecommendations((prev) => ({
      ...prev,
      suggestedTags: prev.suggestedTags.filter((t) => t !== tag),
    }));
  };

  const applySuggestedDate = () => {
    if (recommendations.suggestedDueDate) {
      setFormData((prev) => ({
        ...prev,
        dueDate: recommendations.suggestedDueDate!,
      }));
      setRecommendations((prev) => ({ ...prev, suggestedDueDate: null }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{task ? "编辑任务" : "添加新任务"}</DialogTitle>
          <DialogDescription>
            填写任务信息。支持智能推荐标签和截止日期。
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 标题 */}
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              任务标题 <span className="text-red-500">*</span>
            </label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="输入任务标题..."
              className="w-full"
              aria-required="true"
            />
          </div>

          {/* 描述 */}
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              任务描述
            </label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="输入任务描述..."
              className="min-h-[80px] resize-none"
            />
          </div>

          {/* 优先级和截止日期 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="priority" className="text-sm font-medium">
                优先级
              </label>
              <Select
                value={formData.priority}
                onValueChange={(value: Priority) =>
                  setFormData((prev) => ({ ...prev, priority: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="dueDate" className="text-sm font-medium">
                截止日期 <span className="text-red-500">*</span>
              </label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, dueDate: e.target.value }))
                }
                min={new Date().toISOString().split("T")[0]}
                aria-required="true"
              />
            </div>
          </div>

          {/* 智能推荐 */}
          {(recommendations.suggestedTags.length > 0 ||
            recommendations.suggestedDueDate) && (
            <div className="space-y-2 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center space-x-2 text-sm font-medium text-blue-800 dark:text-blue-200">
                <Lightbulb className="h-4 w-4" />
                <span>智能推荐</span>
              </div>

              {recommendations.suggestedTags.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs text-blue-600 dark:text-blue-400">
                    建议标签：
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {recommendations.suggestedTags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/30 text-xs"
                        onClick={() => applySuggestedTag(tag)}
                      >
                        + {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {recommendations.suggestedDueDate && (
                <div className="space-y-1">
                  <p className="text-xs text-blue-600 dark:text-blue-400">
                    建议截止日期：
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={applySuggestedDate}
                    className="text-xs h-7"
                  >
                    设置为 {recommendations.suggestedDueDate}
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* 标签 */}
          <div className="space-y-2">
            <label htmlFor="tags" className="text-sm font-medium">
              标签
            </label>
            <Input
              id="tags"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagInputKeyDown}
              placeholder="输入标签后按回车或逗号添加..."
              className="w-full"
            />
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {formData.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="pr-1 text-xs">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 hover:text-destructive"
                      aria-label={`删除标签 ${tag}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              取消
            </Button>
            <Button type="submit">{task ? "保存更改" : "添加任务"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import { Lightbulb, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Priority, Task } from "@/types/task";
import {
  getTodayDate,
  recommendDueDate,
  recommendTags,
} from "@/utils/smartRecommendations";

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (task: Omit<Task, "id" | "createdAt">) => void;
  initialTask?: Task;
}

export function TaskForm({
  open,
  onOpenChange,
  onSubmit,
  initialTask,
}: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [dueDate, setDueDate] = useState(getTodayDate());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showRecommendations, setShowRecommendations] = useState(false);

  const resetForm = useCallback(() => {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setTags([]);
    setTagInput("");
    setDueDate(getTodayDate());
    setErrors({});
    setShowRecommendations(false);
  }, []);

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setPriority(initialTask.priority);
      setTags(initialTask.tags);
      setDueDate(initialTask.dueDate);
    } else if (!open) {
      resetForm();
    }
  }, [initialTask, open, resetForm]);

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    setShowRecommendations(value.length > 5);
  };

  const applySmartRecommendations = () => {
    const recommendedTagList = recommendTags(description);
    const newTags = [...new Set([...tags, ...recommendedTagList])];
    setTags(newTags);

    const recommendedDate = recommendDueDate(description);
    if (recommendedDate) {
      setDueDate(recommendedDate);
    }
  };

  const addTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "任务标题不能为空";
    }

    if (!dueDate) {
      newErrors.dueDate = "请选择截止日期";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      tags,
      dueDate,
      completed: initialTask?.completed || false,
    });

    resetForm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialTask ? "编辑任务" : "添加新任务"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 标题 */}
          <div className="space-y-2">
            <Label htmlFor="title">
              任务标题 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="输入任务标题..."
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            {errors.title && (
              <p id="title-error" className="text-sm text-destructive">
                {errors.title}
              </p>
            )}
          </div>

          {/* 描述 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="description">任务描述</Label>
              {showRecommendations && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={applySmartRecommendations}
                  className="text-xs"
                >
                  <Lightbulb className="w-3 h-3 mr-1" />
                  智能推荐
                </Button>
              )}
            </div>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder="描述任务详情...（例如：明天下午会议、本周购物清单）"
              rows={4}
            />
          </div>

          {/* 优先级 */}
          <div className="space-y-2">
            <Label htmlFor="priority">
              优先级 <span className="text-destructive">*</span>
            </Label>
            <Select
              value={priority}
              onValueChange={(v) => setPriority(v as Priority)}
            >
              <SelectTrigger id="priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">高</SelectItem>
                <SelectItem value="medium">中</SelectItem>
                <SelectItem value="low">低</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 标签 */}
          <div className="space-y-2">
            <Label htmlFor="tags">标签</Label>
            <div className="flex gap-2">
              <Input
                id="tags"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入标签后按回车添加..."
              />
              <Button type="button" onClick={addTag} variant="outline">
                添加
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 hover:text-destructive"
                      aria-label={`删除标签 ${tag}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* 截止日期 */}
          <div className="space-y-2">
            <Label htmlFor="dueDate">
              截止日期 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-invalid={!!errors.dueDate}
              aria-describedby={errors.dueDate ? "dueDate-error" : undefined}
            />
            {errors.dueDate && (
              <p id="dueDate-error" className="text-sm text-destructive">
                {errors.dueDate}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit">{initialTask ? "保存" : "添加任务"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

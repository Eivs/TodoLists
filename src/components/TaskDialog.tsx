import { Lightbulb, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import type { Priority, Task, TaskFormData } from "../types/task";
import {
  recommendDueDate,
  recommendPriority,
  recommendTags,
} from "../utils/smartRecommendations";
import { Alert, AlertDescription } from "./ui/alert";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (task: Omit<Task, "id" | "createdAt">) => void;
  editTask?: Task | null;
}

export function TaskDialog({
  open,
  onOpenChange,
  onSubmit,
  editTask,
}: TaskDialogProps) {
  const [formData, setFormData] = useState<TaskFormData>({
    title: "",
    description: "",
    priority: "medium",
    tags: "",
    dueDate: "",
  });

  const [tagInput, setTagInput] = useState("");
  const [tagsList, setTagsList] = useState<string[]>([]);
  const [errors, setErrors] = useState<
    Partial<Record<keyof TaskFormData, string>>
  >({});
  const [recommendations, setRecommendations] = useState<{
    tags: string[];
    dueDate: string | null;
    priority: Priority | null;
  }>({
    tags: [],
    dueDate: null,
    priority: null,
  });

  // 生成唯一 ID
  const titleId = useId();
  const descriptionId = useId();
  const priorityId = useId();
  const tagsId = useId();
  const dueDateId = useId();

  // 初始化表单数据
  useEffect(() => {
    if (editTask) {
      setFormData({
        title: editTask.title,
        description: editTask.description,
        priority: editTask.priority,
        tags: editTask.tags.join(", "),
        dueDate: editTask.dueDate,
      });
      setTagsList(editTask.tags);
    } else {
      setFormData({
        title: "",
        description: "",
        priority: "medium",
        tags: "",
        dueDate: "",
      });
      setTagsList([]);
    }
    setErrors({});
    setRecommendations({
      tags: [],
      dueDate: null,
      priority: null,
    });
  }, [editTask]);

  // 智能推荐
  const handleSmartRecommendations = () => {
    const description = formData.description;
    if (!description.trim()) {
      return;
    }

    const recommendedTags = recommendTags(description);
    const recommendedDueDate = recommendDueDate(description);
    const recommendedPriority = recommendPriority(description);

    setRecommendations({
      tags: recommendedTags,
      dueDate: recommendedDueDate,
      priority: recommendedPriority,
    });
  };

  // 应用推荐的标签
  const applyRecommendedTag = (tag: string) => {
    if (!tagsList.includes(tag)) {
      setTagsList([...tagsList, tag]);
    }
  };

  // 应用推荐的日期
  const applyRecommendedDate = () => {
    if (recommendations.dueDate) {
      setFormData({ ...formData, dueDate: recommendations.dueDate });
    }
  };

  // 应用推荐的优先级
  const applyRecommendedPriority = () => {
    if (recommendations.priority) {
      setFormData({ ...formData, priority: recommendations.priority });
    }
  };

  // 添加标签
  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tagsList.includes(trimmedTag)) {
      setTagsList([...tagsList, trimmedTag]);
      setTagInput("");
    }
  };

  // 移除标签
  const handleRemoveTag = (tagToRemove: string) => {
    setTagsList(tagsList.filter((tag) => tag !== tagToRemove));
  };

  // 表单验证
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof TaskFormData, string>> = {};

    if (!formData.title.trim()) {
      newErrors.title = "任务标题不能为空";
    }

    if (!formData.dueDate) {
      newErrors.dueDate = "请选择截止日期";
    } else {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(formData.dueDate)) {
        newErrors.dueDate = "日期格式必须为 YYYY-MM-DD";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 提交表单
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const taskData: Omit<Task, "id" | "createdAt"> = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      tags: tagsList,
      dueDate: formData.dueDate,
      completed: editTask?.completed || false,
    };

    onSubmit(taskData);
    onOpenChange(false);
  };

  // 键盘事件处理
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && e.ctrlKey) {
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editTask ? "编辑任务" : "添加新任务"}</DialogTitle>
          <DialogDescription>
            {editTask
              ? "修改任务信息并保存"
              : "填写任务详情，系统会为您提供智能推荐"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
          <div className="space-y-4 py-4">
            {/* 标题 */}
            <div className="space-y-2">
              <Label htmlFor={titleId}>
                任务标题 <span className="text-red-500">*</span>
              </Label>
              <Input
                id={titleId}
                placeholder="例如：完成项目报告"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? `${titleId}-error` : undefined}
              />
              {errors.title && (
                <p id={`${titleId}-error`} className="text-sm text-red-500">
                  {errors.title}
                </p>
              )}
            </div>

            {/* 描述 */}
            <div className="space-y-2">
              <Label htmlFor={descriptionId}>任务描述</Label>
              <Textarea
                id={descriptionId}
                placeholder="详细描述任务内容..."
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  setRecommendations({
                    tags: [],
                    dueDate: null,
                    priority: null,
                  });
                }}
                rows={4}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSmartRecommendations}
                className="mt-2"
              >
                <Lightbulb className="w-4 h-4 mr-2" />
                获取智能推荐
              </Button>
            </div>

            {/* 智能推荐提示 */}
            {(recommendations.tags.length > 0 ||
              recommendations.dueDate ||
              recommendations.priority) && (
              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-2">
                    {recommendations.tags.length > 0 && (
                      <div>
                        <span className="font-medium">推荐标签：</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {recommendations.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="outline"
                              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                              onClick={() => applyRecommendedTag(tag)}
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {recommendations.dueDate && (
                      <div>
                        <span className="font-medium">推荐截止日期：</span>
                        <Badge
                          variant="outline"
                          className="ml-2 cursor-pointer hover:bg-primary hover:text-primary-foreground"
                          onClick={applyRecommendedDate}
                        >
                          {recommendations.dueDate}
                        </Badge>
                      </div>
                    )}
                    {recommendations.priority && (
                      <div>
                        <span className="font-medium">推荐优先级：</span>
                        <Badge
                          variant="outline"
                          className="ml-2 cursor-pointer hover:bg-primary hover:text-primary-foreground"
                          onClick={applyRecommendedPriority}
                        >
                          {recommendations.priority === "high"
                            ? "高"
                            : recommendations.priority === "medium"
                              ? "中"
                              : "低"}
                        </Badge>
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {/* 优先级 */}
            <div className="space-y-2">
              <Label htmlFor={priorityId}>
                优先级 <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.priority}
                onValueChange={(value: Priority) =>
                  setFormData({ ...formData, priority: value })
                }
              >
                <SelectTrigger id={priorityId}>
                  <SelectValue placeholder="选择优先级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">高 - 紧急重要</SelectItem>
                  <SelectItem value="medium">中 - 正常处理</SelectItem>
                  <SelectItem value="low">低 - 有空再做</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 标签 */}
            <div className="space-y-2">
              <Label htmlFor={tagsId}>标签</Label>
              <div className="flex gap-2">
                <Input
                  id={tagsId}
                  placeholder="输入标签后按回车"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                />
                <Button type="button" onClick={handleAddTag} variant="outline">
                  添加
                </Button>
              </div>
              {tagsList.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {tagsList.map((tag) => (
                    <Badge key={tag} variant="secondary" className="px-3 py-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-2 hover:text-destructive"
                        aria-label={`移除标签 ${tag}`}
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
              <Label htmlFor={dueDateId}>
                截止日期 <span className="text-red-500">*</span>
              </Label>
              <Input
                id={dueDateId}
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
                aria-invalid={!!errors.dueDate}
                aria-describedby={
                  errors.dueDate ? `${dueDateId}-error` : undefined
                }
              />
              {errors.dueDate && (
                <p id={`${dueDateId}-error`} className="text-sm text-red-500">
                  {errors.dueDate}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit">{editTask ? "保存修改" : "创建任务"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

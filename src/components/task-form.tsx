import { Lightbulb, Plus, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { generateSuggestions } from "@/lib/suggestions";
import type { Priority, Task, TaskFormData } from "@/types/task";

interface TaskFormProps {
  task?: Task;
  onSubmit: (data: TaskFormData) => void;
  onCancel: () => void;
}

export function TaskForm({ task, onSubmit, onCancel }: TaskFormProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dueDateId = useId();

  const [formData, setFormData] = useState<TaskFormData>({
    title: "",
    description: "",
    priority: "medium" as Priority,
    tags: [],
    dueDate: null,
  });

  const [tagInput, setTagInput] = useState("");
  const [suggestions, setSuggestions] = useState<{
    tags: string[];
    dueDate: string | null;
  }>({ tags: [], dueDate: null });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description,
        priority: task.priority,
        tags: task.tags,
        dueDate: task.dueDate,
      });
    }
  }, [task]);

  useEffect(() => {
    if (formData.description) {
      const newSuggestions = generateSuggestions(formData.description);
      setSuggestions(newSuggestions);
    }
  }, [formData.description]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert("任务标题不能为空");
      return;
    }

    onSubmit(formData);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      });
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  const handleApplySuggestions = () => {
    setFormData({
      ...formData,
      tags: [...new Set([...formData.tags, ...suggestions.tags])],
      dueDate: suggestions.dueDate || formData.dueDate,
    });
    setSuggestions({ tags: [], dueDate: null });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor={titleId} className="text-sm font-medium">
          任务标题 *
        </label>
        <Input
          id={titleId}
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="输入任务标题..."
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor={descriptionId} className="text-sm font-medium">
          任务描述
        </label>
        <Textarea
          id={descriptionId}
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="输入任务描述..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="priority" className="text-sm font-medium">
          优先级 *
        </label>
        <Select
          value={formData.priority}
          onValueChange={(value: Priority) =>
            setFormData({ ...formData, priority: value })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="选择优先级" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">高优先级</SelectItem>
            <SelectItem value="medium">中优先级</SelectItem>
            <SelectItem value="low">低优先级</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label htmlFor="tags" className="text-sm font-medium">
          标签
        </label>
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="输入标签..."
            />
            <Button type="button" onClick={handleAddTag} size="sm">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          {formData.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {formData.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor={dueDateId} className="text-sm font-medium">
          截止日期
        </label>
        <Input
          id={dueDateId}
          type="date"
          value={formData.dueDate || ""}
          onChange={(e) =>
            setFormData({
              ...formData,
              dueDate: e.target.value || null,
            })
          }
        />
      </div>

      {suggestions.tags.length > 0 || suggestions.dueDate ? (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-900/20 dark:border-blue-800">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
              智能建议
            </span>
          </div>
          <div className="space-y-1 text-sm text-blue-700 dark:text-blue-400">
            {suggestions.tags.length > 0 && (
              <div>建议标签: {suggestions.tags.join(", ")}</div>
            )}
            {suggestions.dueDate && (
              <div>
                建议截止日期:{" "}
                {new Date(suggestions.dueDate).toLocaleDateString("zh-CN")}
              </div>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleApplySuggestions}
            className="mt-2"
          >
            应用建议
          </Button>
        </div>
      ) : null}

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit">{task ? "更新任务" : "创建任务"}</Button>
      </div>
    </form>
  );
}

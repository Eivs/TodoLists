import { AlertTriangle, Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTaskStore } from "@/stores/taskStore";

export function SmartReminder() {
  const { tasks } = useTaskStore();

  const handleSmartReminder = () => {
    const urgentTasks = tasks.filter((task) => {
      if (!task.dueDate || task.completed) return false;
      const dueDate = new Date(task.dueDate);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return dueDate <= tomorrow;
    });

    if (urgentTasks.length === 0) {
      alert("🎉 太棒了！没有即将到期的任务！");
      return;
    }

    const message =
      `您有 ${urgentTasks.length} 个任务即将到期：\n\n` +
      urgentTasks
        .map(
          (task) =>
            `• ${task.title} - ${task.dueDate ? new Date(task.dueDate).toLocaleDateString("zh-CN") : "无截止日期"}`,
        )
        .join("\n");

    alert(message);

    // 如果浏览器支持通知 API，尝试发送桌面通知
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("任务提醒", {
        body: `您有 ${urgentTasks.length} 个任务即将到期`,
        icon: "/favicon.ico",
      });
    }
  };

  const requestNotificationPermission = () => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          alert("🔔 通知权限已启用！您将在任务到期时收到提醒。");
        }
      });
    }
  };

  const urgentTasks = tasks.filter((task) => {
    if (!task.dueDate || task.completed) return false;
    const dueDate = new Date(task.dueDate);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return dueDate <= tomorrow;
  });

  return (
    <div className="flex items-center gap-4">
      {urgentTasks.length > 0 && (
        <Badge variant="destructive" className="flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          {urgentTasks.length} 个任务即将到期
        </Badge>
      )}

      <Button
        variant="outline"
        size="sm"
        onClick={handleSmartReminder}
        className="flex items-center gap-2"
      >
        <Bell className="w-4 h-4" />
        智能提醒
      </Button>

      {"Notification" in window && Notification.permission === "default" && (
        <Button
          variant="ghost"
          size="sm"
          onClick={requestNotificationPermission}
          className="text-xs"
        >
          启用通知
        </Button>
      )}
    </div>
  );
}

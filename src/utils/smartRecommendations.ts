import type { Priority } from "../types/task";

// 关键词到标签的映射
const TAG_KEYWORDS: Record<string, string[]> = {
  会议: ["会议", "meeting", "讨论", "沟通", "交流"],
  购物: ["购物", "shopping", "买", "购买", "采购"],
  工作: ["工作", "work", "项目", "任务", "开发"],
  学习: ["学习", "study", "阅读", "读书", "课程", "教程"],
  健身: ["健身", "运动", "锻炼", "gym", "跑步"],
  家务: ["家务", "打扫", "清洁", "整理"],
  娱乐: ["娱乐", "电影", "游戏", "旅游", "休闲"],
  财务: ["财务", "账单", "缴费", "报销", "预算"],
  健康: ["健康", "医院", "体检", "看病", "就医"],
  生日: ["生日", "birthday", "庆祝"],
};

// 时间关键词到天数的映射
const TIME_KEYWORDS: Record<string, number> = {
  今天: 0,
  明天: 1,
  后天: 2,
  三天后: 3,
  一周内: 7,
  下周: 7,
  两周后: 14,
  一个月后: 30,
  下月: 30,
};

/**
 * 根据描述内容推荐标签
 */
export function recommendTags(description: string): string[] {
  const lowerDesc = description.toLowerCase();
  const recommendedTags: string[] = [];

  for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword.toLowerCase())) {
        recommendedTags.push(tag);
        break;
      }
    }
  }

  return [...new Set(recommendedTags)]; // 去重
}

/**
 * 根据描述内容推荐截止日期
 */
export function recommendDueDate(description: string): string | null {
  const lowerDesc = description.toLowerCase();

  for (const [keyword, days] of Object.entries(TIME_KEYWORDS)) {
    if (lowerDesc.includes(keyword)) {
      const date = new Date();
      date.setDate(date.getDate() + days);
      return date.toISOString().split("T")[0]; // YYYY-MM-DD
    }
  }

  return null;
}

/**
 * 根据描述内容推荐优先级
 */
export function recommendPriority(description: string): Priority | null {
  const lowerDesc = description.toLowerCase();

  const highPriorityKeywords = [
    "紧急",
    "urgent",
    "重要",
    "important",
    "马上",
    "立即",
    "asap",
  ];
  const lowPriorityKeywords = ["考虑", "maybe", "有空", "闲暇", "可选"];

  for (const keyword of highPriorityKeywords) {
    if (lowerDesc.includes(keyword)) {
      return "high";
    }
  }

  for (const keyword of lowPriorityKeywords) {
    if (lowerDesc.includes(keyword)) {
      return "low";
    }
  }

  return null;
}

/**
 * 检查任务是否即将到期（24小时内）
 */
export function isDueSoon(dueDate: string): boolean {
  const due = new Date(dueDate);
  const now = new Date();
  const diff = due.getTime() - now.getTime();
  const hours = diff / (1000 * 60 * 60);

  return hours > 0 && hours <= 24;
}

/**
 * 检查任务是否已过期
 */
export function isOverdue(dueDate: string): boolean {
  const due = new Date(dueDate);
  const now = new Date();

  return due < now;
}

/**
 * 格式化日期显示
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const taskDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  if (taskDate.getTime() === today.getTime()) {
    return "今天";
  }
  if (taskDate.getTime() === tomorrow.getTime()) {
    return "明天";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

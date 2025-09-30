import type { SmartRecommendations } from "@/types/task";

// 关键词映射到标签
const keywordToTags: Record<string, string[]> = {
  会议: ["工作", "会议"],
  开会: ["工作", "会议"],
  讨论: ["工作", "会议"],
  报告: ["工作", "报告"],
  学习: ["学习", "个人"],
  读书: ["学习", "个人"],
  锻炼: ["健康", "运动"],
  健身: ["健康", "运动"],
  跑步: ["健康", "运动"],
  购物: ["生活", "购物"],
  买菜: ["生活", "购物"],
  超市: ["生活", "购物"],
  打扫: ["生活", "家务"],
  清洁: ["生活", "家务"],
  洗衣: ["生活", "家务"],
  约会: ["社交", "个人"],
  朋友: ["社交", "个人"],
  家人: ["家庭", "个人"],
  孩子: ["家庭", "孩子"],
  学校: ["家庭", "孩子"],
  医生: ["健康", "医疗"],
  医院: ["健康", "医疗"],
  复查: ["健康", "医疗"],
  项目: ["工作", "项目"],
  截止: ["工作", "紧急"],
  ddl: ["工作", "紧急"],
  测试: ["工作", "测试"],
  部署: ["工作", "开发"],
  代码: ["工作", "开发"],
  编程: ["工作", "开发"],
};

// 时间关键词映射到天数
const timeKeywordToDays: Record<string, number> = {
  今天: 0,
  明天: 1,
  后天: 2,
  一周: 7,
  两周: 14,
  一个月: 30,
  下个月: 30,
  周一: getDaysUntilWeekday(1),
  周二: getDaysUntilWeekday(2),
  周三: getDaysUntilWeekday(3),
  周四: getDaysUntilWeekday(4),
  周五: getDaysUntilWeekday(5),
  周六: getDaysUntilWeekday(6),
  周日: getDaysUntilWeekday(0),
  星期一: getDaysUntilWeekday(1),
  星期二: getDaysUntilWeekday(2),
  星期三: getDaysUntilWeekday(3),
  星期四: getDaysUntilWeekday(4),
  星期五: getDaysUntilWeekday(5),
  星期六: getDaysUntilWeekday(6),
  星期日: getDaysUntilWeekday(0),
};

function getDaysUntilWeekday(targetWeekday: number): number {
  const today = new Date().getDay();
  const daysUntilTarget = (targetWeekday - today + 7) % 7;
  return daysUntilTarget === 0 ? 7 : daysUntilTarget; // 如果是今天，返回下周
}

export function generateSmartRecommendations(
  title: string,
  description: string,
): SmartRecommendations {
  const text = `${title} ${description}`.toLowerCase();
  const suggestedTags = new Set<string>();
  let suggestedDueDate: string | null = null;

  // 提取标签推荐
  Object.entries(keywordToTags).forEach(([keyword, tags]) => {
    if (text.includes(keyword)) {
      tags.forEach((tag) => suggestedTags.add(tag));
    }
  });

  // 提取日期推荐
  Object.entries(timeKeywordToDays).forEach(([keyword, days]) => {
    if (text.includes(keyword)) {
      const date = new Date();
      date.setDate(date.getDate() + days);
      suggestedDueDate = date.toISOString().split("T")[0];
      return; // 找到第一个匹配的时间关键词就返回
    }
  });

  // 检查具体的日期格式（如 "2024-01-15" 或 "1月15日"）
  const datePatterns = [
    /(\d{4})-(\d{1,2})-(\d{1,2})/, // YYYY-MM-DD
    /(\d{1,2})月(\d{1,2})日/, // M月D日
    /(\d{1,2})\/(\d{1,2})/, // M/D
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      let year, month, day;
      if (pattern === datePatterns[0]) {
        // YYYY-MM-DD
        [, year, month, day] = match;
      } else {
        // 其他格式，使用当前年份
        year = new Date().getFullYear();
        [, month, day] = match;
      }

      const date = new Date(
        parseInt(String(year), 10),
        parseInt(month, 10) - 1,
        parseInt(day, 10),
      );
      if (!Number.isNaN(date.getTime())) {
        suggestedDueDate = date.toISOString().split("T")[0];
        break;
      }
    }
  }

  return {
    suggestedTags: Array.from(suggestedTags),
    suggestedDueDate,
  };
}

export function isTaskOverdue(dueDate: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  return due < today;
}

export function isTaskDueSoon(dueDate: string, daysAhead: number = 1): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const futureDate = new Date(today);
  futureDate.setDate(futureDate.getDate() + daysAhead);
  const due = new Date(dueDate);
  return due >= today && due <= futureDate;
}

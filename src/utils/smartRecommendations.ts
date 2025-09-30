/**
 * 智能推荐系统
 * 根据任务描述自动推荐标签和截止日期
 */

interface TagKeyword {
  keywords: string[];
  tag: string;
}

interface DateKeyword {
  keywords: string[];
  daysOffset: number;
}

// 标签关键词映射
const TAG_KEYWORDS: TagKeyword[] = [
  { keywords: ["会议", "开会", "讨论", "面试"], tag: "会议" },
  { keywords: ["购物", "买", "采购"], tag: "购物" },
  { keywords: ["学习", "阅读", "看书", "教程"], tag: "学习" },
  { keywords: ["工作", "项目", "任务", "开发"], tag: "工作" },
  { keywords: ["运动", "健身", "锻炼", "跑步"], tag: "运动" },
  { keywords: ["家务", "打扫", "清洁"], tag: "家务" },
  { keywords: ["娱乐", "电影", "游戏"], tag: "娱乐" },
  { keywords: ["旅行", "出差", "旅游"], tag: "旅行" },
  { keywords: ["健康", "医院", "体检", "看病"], tag: "健康" },
  { keywords: ["财务", "付款", "缴费", "账单"], tag: "财务" },
];

// 日期关键词映射
const DATE_KEYWORDS: DateKeyword[] = [
  { keywords: ["今天", "今日"], daysOffset: 0 },
  { keywords: ["明天", "明日"], daysOffset: 1 },
  { keywords: ["后天"], daysOffset: 2 },
  { keywords: ["本周", "这周"], daysOffset: 7 },
  { keywords: ["下周", "下星期"], daysOffset: 7 },
  { keywords: ["两周"], daysOffset: 14 },
  { keywords: ["一个月", "下月"], daysOffset: 30 },
];

/**
 * 根据描述推荐标签
 */
export function recommendTags(description: string): string[] {
  const lowerDesc = description.toLowerCase();
  const recommendedTags: string[] = [];

  for (const { keywords, tag } of TAG_KEYWORDS) {
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword)) {
        if (!recommendedTags.includes(tag)) {
          recommendedTags.push(tag);
        }
        break;
      }
    }
  }

  return recommendedTags;
}

/**
 * 根据描述推荐截止日期
 */
export function recommendDueDate(description: string): string | null {
  const lowerDesc = description.toLowerCase();

  for (const { keywords, daysOffset } of DATE_KEYWORDS) {
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword)) {
        const date = new Date();
        date.setDate(date.getDate() + daysOffset);
        return formatDate(date);
      }
    }
  }

  return null;
}

/**
 * 格式化日期为 YYYY-MM-DD
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * 检查任务是否即将到期（24小时内）
 */
export function isTaskDueSoon(dueDate: string): boolean {
  const due = new Date(dueDate);
  const now = new Date();
  const hoursDiff = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
  return hoursDiff > 0 && hoursDiff <= 24;
}

/**
 * 检查任务是否已经过期
 */
export function isTaskOverdue(dueDate: string): boolean {
  const due = new Date(dueDate);
  const now = new Date();
  return due < now;
}

/**
 * 获取今天的日期（YYYY-MM-DD格式）
 */
export function getTodayDate(): string {
  return formatDate(new Date());
}

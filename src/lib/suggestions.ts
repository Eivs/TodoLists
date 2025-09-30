export interface Suggestions {
  tags: string[];
  dueDate: string | null;
}

const keywordToTagMap: Record<string, string[]> = {
  // 工作相关
  会议: ["会议", "工作"],
  电话: ["电话", "沟通"],
  邮件: ["邮件", "工作"],
  报告: ["报告", "文档"],
  演示: ["演示", "工作"],
  项目: ["项目", "工作"],

  // 学习相关
  学习: ["学习", "教育"],
  阅读: ["阅读", "学习"],
  作业: ["作业", "学习"],
  考试: ["考试", "学习"],

  // 生活相关
  购物: ["购物", "生活"],
  买菜: ["购物", "生活"],
  做饭: ["烹饪", "生活"],
  打扫: ["清洁", "家务"],
  洗衣: ["洗衣", "家务"],

  // 健康相关
  运动: ["运动", "健康"],
  健身: ["健身", "健康"],
  跑步: ["跑步", "运动"],
  瑜伽: ["瑜伽", "运动"],
  体检: ["体检", "健康"],

  // 娱乐相关
  电影: ["电影", "娱乐"],
  游戏: ["游戏", "娱乐"],
  聚会: ["聚会", "社交"],
  旅行: ["旅行", "休闲"],

  // 财务相关
  账单: ["账单", "财务"],
  缴费: ["缴费", "财务"],
  报销: ["报销", "财务"],
};

const timeKeywords: Record<string, number> = {
  今天: 0,
  明天: 1,
  后天: 2,
  大后天: 3,
  下周: 7,
  下周一: 7,
  下周二: 8,
  下周三: 9,
  下周四: 10,
  下周五: 11,
  下周六: 12,
  下周日: 13,
  一周内: 7,
  两周内: 14,
  一个月内: 30,
  三个月内: 90,
};

function calculateDueDate(keyword: string): string | null {
  const daysToAdd = timeKeywords[keyword];
  if (daysToAdd !== undefined) {
    const date = new Date();
    date.setDate(date.getDate() + daysToAdd);
    return date.toISOString().split("T")[0]; // YYYY-MM-DD format
  }
  return null;
}

export function generateSuggestions(description: string): Suggestions {
  const suggestions: Suggestions = {
    tags: [],
    dueDate: null,
  };

  const lowerDescription = description.toLowerCase();

  // 生成标签建议
  for (const [keyword, tags] of Object.entries(keywordToTagMap)) {
    if (lowerDescription.includes(keyword.toLowerCase())) {
      suggestions.tags.push(...tags);
    }
  }

  // 去重标签
  suggestions.tags = [...new Set(suggestions.tags)];

  // 生成截止日期建议
  for (const keyword of Object.keys(timeKeywords)) {
    if (lowerDescription.includes(keyword.toLowerCase())) {
      const dueDate = calculateDueDate(keyword);
      if (dueDate && !suggestions.dueDate) {
        suggestions.dueDate = dueDate;
        break;
      }
    }
  }

  return suggestions;
}

export function highlightUrgentTasks(
  tasks: Array<{ dueDate?: string | null; completed: boolean }>,
): Array<{ dueDate?: string | null; completed: boolean; isUrgent: boolean }> {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return tasks.map((task) => {
    if (!task.dueDate || task.completed) {
      return { ...task, isUrgent: false };
    }

    const dueDate = new Date(task.dueDate);
    const isUrgent = dueDate <= tomorrow;

    return { ...task, isUrgent };
  });
}

import type { FilterOptions, SortBy, Task } from "../types/task";

/**
 * 过滤任务列表
 */
export function filterTasks(
  tasks: Task[],
  searchQuery: string,
  filterOptions: FilterOptions,
): Task[] {
  return tasks.filter((task) => {
    // 搜索过滤
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesTitle = task.title.toLowerCase().includes(query);
      const matchesDescription = task.description.toLowerCase().includes(query);
      const matchesTags = task.tags.some((tag) =>
        tag.toLowerCase().includes(query),
      );

      if (!matchesTitle && !matchesDescription && !matchesTags) {
        return false;
      }
    }

    // 优先级过滤
    if (filterOptions.priority && task.priority !== filterOptions.priority) {
      return false;
    }

    // 标签过滤
    if (filterOptions.tag && !task.tags.includes(filterOptions.tag)) {
      return false;
    }

    // 完成状态过滤
    if (!filterOptions.showCompleted && task.completed) {
      return false;
    }

    return true;
  });
}

/**
 * 排序任务列表
 */
export function sortTasks(tasks: Task[], sortBy: SortBy): Task[] {
  const sorted = [...tasks];

  switch (sortBy) {
    case "priority": {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      sorted.sort(
        (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
      );
      break;
    }
    case "dueDate": {
      sorted.sort((a, b) => {
        const dateA = new Date(a.dueDate).getTime();
        const dateB = new Date(b.dueDate).getTime();
        return dateA - dateB;
      });
      break;
    }
    default: {
      sorted.sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateB - dateA; // 降序（最新的在前面）
      });
      break;
    }
  }

  return sorted;
}

/**
 * 获取所有唯一标签
 */
export function getAllTags(tasks: Task[]): string[] {
  const tagsSet = new Set<string>();

  for (const task of tasks) {
    for (const tag of task.tags) {
      tagsSet.add(tag);
    }
  }

  return Array.from(tagsSet).sort();
}

/**
 * 获取任务统计信息
 */
export function getTaskStats(tasks: Task[]) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const incomplete = total - completed;

  return {
    total,
    completed,
    incomplete,
  };
}

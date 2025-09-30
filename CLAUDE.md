# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概览

TodoLists 是一个基于 React 19 和 Vite 的现代前端应用，使用 TypeScript、Tailwind CSS v4 和 shadcn/ui 组件库构建。

## 开发命令

```bash
# 使用 pnpm（必须）
pnpm dev      # 启动开发服务器 (http://localhost:5173)
pnpm build    # TypeScript 检查 + 生产构建
pnpm lint     # Biome 代码检查和自动修复
pnpm preview  # 预览生产构建

# 添加 shadcn/ui 组件
npx shadcn@latest add [component-name]
```

## 架构概述

### 技术栈
- **React 19.1.1** + React Compiler (babel-plugin-react-compiler)
- **Zustand** - React 状态管理库
- **TypeScript 5.8.3** - 严格模式配置
- **Vite** (rolldown-vite@7.1.12) - 基于 Rolldown 的构建工具
- **Tailwind CSS 4.1.13** - 原子化 CSS 框架
- **shadcn/ui** (new-york 风格) - 基于 Radix UI 的组件库
- **Biome 2.2.4** - 代码格式化和检查（替代 ESLint + Prettier）

### 目录结构
- `src/components/ui/` - shadcn/ui 组件
- `src/store` - 状态管理
- `src/lib/utils.ts` - 工具函数（包含 cn 函数）
- `src/App.tsx` - 主应用组件
- `@/` - TypeScript 路径别名，映射到 `src/`

### 关键配置
- **TypeScript**: 启用所有严格检查，配置了 `@/*` 路径别名
- **Biome**: 2 空格缩进，双引号，80 字符行宽，自动组织导入
- **Tailwind**: 使用 CSS 变量，支持暗色模式（`.dark` 类切换）
- **主题系统**: OKLCH 色彩空间，完整的语义化设计令牌

### 组件开发模式

使用 shadcn/ui 组件时：
```typescript
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// 组件变体使用 class-variance-authority (cva)
// 支持 asChild prop（通过 Radix UI Slot）
```

### 代码规范
- 运行 `pnpm lint` 自动格式化和修复代码
- React Hooks 依赖严格检查
- 禁止使用 `any` 类型
- 导入自动排序

## 重要注意事项

1. **必须使用 pnpm** 作为包管理器（配置了特殊的 overrides）
2. **React Compiler** 已启用，无需手动 memoization
3. **Biome** 处理所有代码格式化和检查，无需 ESLint/Prettier
4. **暗色模式** 通过根元素的 `.dark` 类切换
5. 当前**无测试框架**配置，如需添加建议使用 Vitest
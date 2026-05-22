# Web3 资产管理系统前端

## 项目概述

这是一个基于 Vue 3 + TypeScript + Vite 的 Web3 资产管理系统前端项目，主要功能包括：

- **账号管理** - 用户账号的增删改查、权限分配
- **多签管理** - 多签钱包的创建、成员管理、阈值设置
- **代币管理** - 代币的发行、铸造、销毁、转账
- **资产管理** - 资产池管理、代币分发（即时/锁仓）
- **审核管理** - 多级审批流程

## 技术栈

- **框架**: Vue 3 (Composition API + `<script setup>`)
- **语言**: TypeScript
- **构建工具**: Vite 7
- **路由**: Vue Router 4
- **状态管理**: Pinia
- **样式**: Tailwind CSS v4
- **国际化**: Vue i18n（支持 zh-CN, zh-HK, en）
- **HTTP 客户端**: Axios
- **图标**: Lucide Vue Next
- **Web3**: MetaMask 集成、Safe 多签

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 生成 API 客户端代码（自动标准化命名）
pnpm yapi-to-api
```

> **注意**: API 代码生成会自动统一命名规则（`internal_controller.*` → `controller.*`），详见 [API_GENERATION.md](./API_GENERATION.md)

## 项目结构

```
src/
├── api/           # API 客户端（swagger-typescript-api 自动生成）
├── components/    # 组件
│   ├── ui/        # 通用 UI 组件
│   └── {module}/  # 业务模块组件
├── composables/   # Vue Composables
├── config/        # 配置文件（权限、区块链等）
├── directives/    # Vue 指令（权限指令等）
├── i18n/          # 国际化
├── lib/           # 工具库
├── router/        # 路由配置
├── services/      # 业务服务层
├── store/         # Pinia 状态管理
├── types/         # TypeScript 类型定义
├── utils/         # 工具函数
└── views/         # 页面视图
```

## 开发规范

详细规范文档位于 `.claude/rules/` 目录：

| 文档 | 说明 |
|------|------|
| [project-structure.md](.claude/rules/project-structure.md) | 项目结构规范 |
| [code-style.md](.claude/rules/code-style.md) | 代码风格规范 |
| [component-development.md](.claude/rules/component-development.md) | 组件开发规范 |
| [api-integration.md](.claude/rules/api-integration.md) | API 集成规范 |
| [dictionary-enum.md](.claude/rules/dictionary-enum.md) | 字典和枚举规范 |
| [permission-system.md](.claude/rules/permission-system.md) | 权限系统规范 |
| [i18n.md](.claude/rules/i18n.md) | 国际化规范 |

## 核心约定

### 1. 组件开发
- 使用 Composition API + `<script setup>`
- UI 组件放 `components/ui/`，业务组件放 `components/{module}/`
- 页面组件以 `View.vue` 结尾

### 2. API 调用
- 统一使用 `src/api/client.ts` 导出的 `api` 实例
- 始终处理错误并显示加载状态
- 数据映射在服务层完成

### 3. 类型定义
- 优先使用 `type` 而非 `interface`
- 使用 `type import` 导入类型
- 避免使用 `any`

### 4. 状态映射
- 字典定义在 `src/utils/dictionary.ts`
- 使用 `as const` 确保类型推导
- 提供 `getXxxText()` 转换函数

### 5. 权限控制
- 权限配置在 `src/config/permissions.ts`
- 使用 `v-perms` 指令控制元素显示
- 使用 `hasPermission()` 函数检查权限

### 6. 国际化
- 所有面向用户的文本使用 `$t()` 或 `t()`
- 语言文件按模块组织
- 保持三个语言文件结构一致

## 常用 Skills

项目提供了以下开发辅助 Skills（使用 `/skill-name` 调用）：

- `/api-template` - API 调用模板
- `/component-scaffold` - 组件脚手架
- `/dict-pattern` - 字典模式
- `/i18n-helper` - 国际化辅助
- `/permission-guard` - 权限守卫

## 注意事项

- 不要手动修改 `src/api/index.ts`（自动生成）
- 提交前确保 ESLint 检查通过
- 新功能需添加相应的国际化文案
- 涉及权限的功能需配置权限常量

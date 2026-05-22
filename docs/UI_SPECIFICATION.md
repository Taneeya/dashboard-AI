# 资管平台 V1.0 UI规范指南

> 本规范用于确保设计还原精度，包含精确的视觉参数和完整的代码示例。

---

## 📚 目录

1. [全局设置](#全局设置)
2. [色彩系统](#色彩系统)
3. [字体排版](#字体排版)
4. [布局结构](#布局结构)
5. [组件规范](#组件规范)
6. [交互规范](#交互规范)
7. [动画规范](#动画规范)
8. [页面模板](#页面模板)

---

## 1. 全局设置

### CSS变量定义

```css
:root {
  /* 品牌渐变 */
  --brand-gradient: linear-gradient(90deg, #2563eb 0%, #3b82f6 100%);

  /* 背景色 */
  --body-bg: #f1f5f9;        /* slate-100 */
  --sidebar-bg: #ffffff;
  --card-bg: #ffffff;

  /* 文字色 */
  --text-primary: #0f172a;    /* slate-900 */
  --text-secondary: #475569;  /* slate-600 */
  --text-muted: #64748b;      /* slate-500 */
  --text-placeholder: #94a3b8; /* slate-400 */

  /* 边框色 */
  --border-default: #e2e8f0;  /* slate-200 */
  --border-hover: #cbd5e1;    /* slate-300 */

  /* 阴影 */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);

  /* 圆角 */
  --radius-sm: 0.375rem;  /* 6px */
  --radius-md: 0.5rem;    /* 8px */
  --radius-lg: 0.75rem;   /* 12px */
  --radius-xl: 1rem;      /* 16px */
}

/* 品牌渐变类 */
.bg-brand-gradient {
  background: linear-gradient(90deg, #2563eb 0%, #3b82f6 100%);
}

/* 品牌阴影 */
.shadow-brand {
  box-shadow: 0 4px 14px 0 rgb(37 99 235 / 0.3);
}

/* 侧边栏激活态 */
.sidebar-active {
  background: var(--brand-gradient);
  color: white;
  box-shadow: 0 4px 14px 0 rgb(37 99 235 / 0.25);
}

/* 列表标题栏 */
.list-title-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  border-bottom: 1px solid #e2e8f0;
  background: #ffffff;
}

.list-title {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
}

/* 详情页图标（详情页复制按钮） */
.detail-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  color: #94a3b8;
  transition: all 0.2s;
}

.detail-icon-btn:hover {
  background: #f1f5f9;
  color: #64748b;
}
```

---

## 2. 色彩系统

### 品牌色

| 名称 | HEX | RGB | 用途 |
|------|-----|-----|------|
| **Brand Blue** | `#2563eb` | rgb(37, 99, 235) | 主按钮、链接、图标 |
| **Brand Light** | `#3b82f6` | rgb(59, 130, 246) | 渐变终点、渲染点缀 |

### 文字色

| 层级 | HEX | Tailwind | 用途 |
|------|-----|----------|------|
| Primary | `#0f172a` | slate-900 | 标题、重要内容 |
| Secondary | `#334155` | slate-700 | Label、表头 |
| Tertiary | `#475569` | slate-600 | 正文、次级链接 |
| Muted | `#64748b` | slate-500 | 辅助文字、描述文本 |
| Placeholder | `#94a3b8` | slate-400 | 占位符、次要图标 |

### 背景色

| 名称 | HEX | Tailwind | 用途 |
|------|-----|----------|------|
| Body | `#f1f5f9` | slate-100 | 页面背景 |
| Card | `#ffffff` | white | 卡片背景 |
| Hover | `#f8fafc` | slate-50 | 渲染背景 |
| Disabled | `#f1f5f9` | slate-100 | 禁用背景 |

### 边框色

| 名称 | HEX | Tailwind | 用途 |
|------|-----|----------|------|
| Default | `#e2e8f0` | slate-200 | 默认边框 |
| Hover | `#cbd5e1` | slate-300 | 渲染边框 |
| Focus | `#2563eb` | blue-600 | 聚焦边框 |

### 状态色

| 状态 | HEX | Tailwind | 用途 |
|------|-----|----------|------|
| Success | `#22c55e` | green-500 | 启用、成功 |
| Success BG | `#dcfce7` | green-100 | 启用标签背景 |
| Error | `#ef4444` | red-500 | 错误、删除 |
| Error BG | `#fee2e2` | red-100 | 错误标签背景 |
| Warning | `#f59e0b` | amber-500 | 警告 |
| Warning BG | `#fef3c7` | amber-100 | 警告标签背景 |

---

## 3. 字体排版

### 字体家族

```css
font-family: 'Inter', 'Noto Sans TC', sans-serif;
```

### 字号系统

| 名称 | 尺寸 | Tailwind | 行高 | 用途 |
|------|------|----------|------|------|
| Tiny | 11px | text-[11px] | 14px | 小标签 |
| XS | 12px | text-xs | 16px | 辅助文字 |
| SM | 14px | text-sm | 20px | 正文、按钮 |
| Base | 16px | text-base | 24px | 次级、标题 |
| LG | 18px | text-lg | 28px | 页面标题 |
| XL | 20px | text-xl | 28px | 大标题 |

### 字重系统

| 名称 | 值 | Tailwind | 用途 |
|------|-----|----------|------|
| Normal | 400 | font-normal | 正文 |
| Medium | 500 | font-medium | 次级、标签 |
| Semibold | 600 | font-semibold | 标题、强调 |
| Bold | 700 | font-bold | 按钮、重要标题 |

### 文字组合示例

```tsx
{/* 页面标题 - Header中 */}
<h2 className="text-lg font-bold text-slate-800">帐号管理</h2>

{/* 卡片标题 */}
<h3 className="text-base font-semibold text-slate-900">资产列表</h3>

{/* 表头文字 */}
<th className="text-xs font-semibold text-slate-600">电邮</th>

{/* 正文 */}
<p className="text-sm text-slate-600">kyle@wisepool.com.cn</p>

{/* 辅助文字 */}
<span className="text-xs text-slate-500">创建时间</span>

{/* 按钮文字 */}
<button className="text-sm font-bold">提交</button>
```

---

## 4. 布局结构

### 整体布局

```
┌─────────────────────────────────────────────────────┐
│  Header (h-16, fixed)                               │
├───────────┬─────────────────────────────────────────┤
│          │                                          │
│ Sidebar  │  Main Content                            │
│ (w-44)   │  (flex-1, overflow-auto)                 │
│          │                                          │
│          │  ┌────────────────────────────────────┐  │
│          │  │  Page Header (h-16)                │  │
│          │  └────────────────────────────────────┘  │
│          │                                          │
│          │  ┌────────────────────────────────────┐  │
│          │  │  Content (px-8)                    │  │
│          │  │                                    │  │
│          │  │  ┌──────────────────────────────┐  │  │
│          │  │  │  Card (rounded-xl, shadow-sm)│  │  │
│          │  │  └──────────────────────────────┘  │  │
│          │  └────────────────────────────────────┘  │
│          │                                          │
│  (用户) │                                          │
│          │                                          │
└──────────┴──────────────────────────────────────────┘
```

### 布局代码

```tsx
<div className="h-screen flex overflow-hidden">
  {/* 侧边栏 */}
  <aside className="w-44 flex-shrink-0 bg-white flex flex-col border-r border-slate-200 h-screen">
    {/* Logo区 h-16 */}
    <div className="h-16 flex items-center px-6 border-b border-slate-100">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-brand-gradient flex items-center justify-center shadow-md shadow-blue-500/10">
          <span className="material-symbols-outlined text-white text-lg">account_balance_wallet</span>
        </div>
        <div className="text-slate-800 text-sm font-bold tracking-tight">资管平台V1.0</div>
      </div>
    </div>

    {/* 导航区 */}
    <nav className="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
      {/* 导航项 */}
    </nav>

    {/* 用户区 p-4 */}
    <div className="p-4 bg-white">
      {/* 用户信息 */}
    </div>
  </aside>

  {/* 主内容区 */}
  <main className="flex-1 overflow-auto bg-slate-100">
    <div className="min-h-full">
      {children}
    </div>
  </main>
</div>
```

### 页面布局

```tsx
<div className="space-y-6">
  {/* 顶部Header */}
  <header className="h-16 bg-white px-8 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200">
    <div className="flex items-center gap-2">
      <h2 className="text-lg font-bold text-slate-800">帐号管理</h2>
    </div>
    <div className="flex items-center gap-3">
      {/* 操作按钮 */}
    </div>
  </header>

  {/* 内容区 */}
  <div className="px-8">
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* 列表标题栏 */}
      <div className="list-title-bar">
        <h3 className="list-title">资产列表</h3>
        {/* 筛选器 */}
      </div>

      {/* 表格 */}
      <div className="overflow-x-auto">
        <Table>
          {/* 内容 */}
        </Table>
      </div>

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-white">
          <span className="text-sm text-slate-500">共 {total} 条记录</span>
          <div className="flex items-center gap-4">
            {/* 分页按钮 */}
          </div>
        </div>
      )}
    </div>
  </div>
</div>
```

---

## 5. 组件规范

### 5.1 按钮 (Button)

#### 主要按钮（品牌渐变）

```tsx
<button className="h-9 px-4 text-sm font-bold text-white bg-brand-gradient hover:opacity-90 rounded-lg shadow-md shadow-blue-500/30 transition-all flex items-center gap-2">
  <span className="material-symbols-outlined text-base">add</span>
  新增资产
</button>
```

**规格**：
- 高度：36px (`h-9`)
- 内距离：左右 16px (`px-4`)
- 字号：14px (`text-sm`)
- 字重：700 (`font-bold`)
- 圆角：8px (`rounded-lg`)
- 阴影：`shadow-md shadow-blue-500/30`
- 渲染：透明度 90% (`hover:opacity-90`)

#### 次要按钮（白色边框）

```tsx
<button className="h-9 px-4 text-sm font-medium text-slate-600 bg-white hover:bg-slate-50 rounded-lg transition-all flex items-center gap-2 border border-slate-200 shadow-sm">
  <span className="material-symbols-outlined text-base">history</span>
  操作日志
</button>
```

**规格**：
- 高度：36px (`h-9`)
- 内距离：左右 16px (`px-4`)
- 字号：14px (`text-sm`)
- 字重：500 (`font-medium`)
- 圆角：8px (`rounded-lg`)
- 边框：1px solid slate-200
- 阴影：`shadow-sm`
- 渲染：背景 slate-50

#### 文字按钮（列表操作）

```tsx
<button className="text-sm font-medium text-[#1f2937] hover:text-[#2563eb] hover:bg-blue-50 active:bg-blue-100 h-8 px-3 rounded inline-flex items-center transition-colors">
  查看
</button>
```

**规格**：
- 高度：32px (`h-8`)
- 内距离：左右 12px (`px-3`)
- 字号：14px (`text-sm`)
- 字重：500 (`font-medium`)
- 圆角：4px (`rounded`)
- 颜色：`#1f2937`
- 渲染：颜色 `#2563eb`，背景 `blue-50`
- 激活：背景 `blue-100`

#### 危险按钮

```tsx
<button className="text-sm text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-3 rounded inline-flex items-center transition-colors">
  删除
</button>
```

### 5.2 输入框 (Input)

```tsx
<Input
  placeholder="搜索电邮或姓名"
  className="w-44 h-9 pl-10 border-slate-200 focus-visible:ring-[#2563eb] focus-visible:border-[#2563eb] text-sm transition-all"
/>
```

**规格**：
- 高度：36px (`h-9`)
- 圆角：6px（默认）
- 边框：1px solid slate-200
- 聚焦边框：`#2563eb`
- 聚焦环：1px `#2563eb`
- 字号：14px (`text-sm`)
- 过渡：`transition-all`

#### 带图标的输入框

```tsx
<div className="relative w-44">
  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
  <Input
    placeholder="搜索电邮或姓名"
    className="w-44 h-9 pl-10 border-slate-200 focus-visible:ring-[#2563eb] focus-visible:border-[#2563eb] text-sm transition-all"
  />
</div>
```

**规格**：
- 图标大小：16px (`w-4 h-4`)
- 图标颜色：slate-400
- 左内距离：40px (`pl-10`)

### 5.3 下拉选择 (Select)

```tsx
<Select value={value} onValueChange={setValue}>
  <SelectTrigger className="w-32 h-9 border-slate-200 focus-visible:ring-[#2563eb] focus-visible:border-[#2563eb] text-sm">
    <SelectValue placeholder="权限" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="all">全部</SelectItem>
    <SelectItem value="admin">管理员</SelectItem>
    <SelectItem value="token">代币管理</SelectItem>
    <SelectItem value="fund">资产管理</SelectItem>
  </SelectContent>
</Select>
```

**规格**：
- 触发器高度：36px (`h-9`)
- 字号：14px (`text-sm`)
- 边框：slate-200
- 聚焦：`#2563eb`

### 5.4 表格 (Table)

#### 表头

```tsx
<TableHeader>
  <TableRow className="bg-slate-50 hover:bg-slate-50 border-b border-slate-200">
    <TableHead className="font-semibold text-slate-600 text-xs h-12 px-6">电邮</TableHead>
    <TableHead className="font-semibold text-slate-600 text-xs">姓名</TableHead>
    <TableHead className="font-semibold text-slate-600 text-xs">权限</TableHead>
    <TableHead className="font-semibold text-slate-600 text-xs">创建时间</TableHead>
    <TableHead className="font-semibold text-slate-600 text-xs text-center">状态</TableHead>
    <TableHead className="font-semibold text-slate-600 text-xs text-center">操作</TableHead>
  </TableRow>
</TableHeader>
```

**规格**：
- 背景：slate-50
- 高度：48px (`h-12`)
- 字号：12px (`text-xs`)
- 字重：600 (`font-semibold`)
- 颜色：slate-600
- 内距离：24px (`px-6`)
- 边框：底部 1px solid slate-200

#### 表格行

```tsx
<TableRow className="hover:bg-slate-50 transition-colors h-16 border-b border-slate-100">
  <TableCell className="text-sm text-slate-900 font-medium px-6">kyle@wisepool.com.cn</TableCell>
  <TableCell className="text-sm text-slate-600">Kyle Chen</TableCell>
  <TableCell className="text-sm">
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
      代币管理
    </span>
  </TableCell>
  <TableCell className="text-sm text-slate-600">2024-01-15</TableCell>
  <TableCell className="text-center">
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
      <span className="size-1.5 rounded-full bg-emerald-500" />
      已启用
    </span>
  </TableCell>
  <TableCell className="text-center">
    <button className="text-sm font-medium text-[#1f2937] hover:text-[#2563eb] hover:bg-blue-50 active:bg-blue-100 h-8 px-3 rounded inline-flex items-center transition-colors">
      查看
    </button>
  </TableCell>
</TableRow>
```

**规格**：
- 行高：64px (`h-16`)
- 渲染背景：slate-50
- 过渡：`transition-colors`
- 边框：底部 1px solid slate-100
- 正文颜色：slate-600
- 强调文字：slate-900 + font-medium

#### 状态标签

```tsx
{/* 启用状态 */}
<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
  <span className="size-1.5 rounded-full bg-emerald-500" />
  已启用
</span>

{/* 停用状态 */}
<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
  <span className="size-1.5 rounded-full bg-slate-500" />
  已停用
</span>
```

### 5.5 抽屉 (Drawer/Sheet)

```tsx
<Sheet open={open} onOpenChange={onOpenChange}>
  <SheetContent className="flex flex-col sm:max-w-md p-0">
    {/* 标题 */}
    <div className="px-5 pt-3 pb-[14px] border-b border-slate-200">
      <h2 className="text-base font-semibold text-slate-900">资产详情</h2>
    </div>

    {/* 可滚动内容 */}
    <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-3 pt-2">
      {/* 内容卡片 */}
    </div>

    {/* 底部按钮 */}
    <div className="flex items-center gap-3 p-4 border-t border-slate-200 bg-white">
      <button className="flex-1 h-10 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
        取消
      </button>
      <button className="flex-1 h-10 text-sm font-bold text-white bg-brand-gradient rounded-lg shadow-md shadow-blue-500/30 hover:opacity-90 transition-all">
        保存
      </button>
    </div>
  </SheetContent>
</Sheet>
```

**规格**：
- 宽度：最大 448px (`sm:max-w-md`)
- 标题区内距离：20px 水平，12px 垂直
- 内容区内距离：20px 水平，16px 底部
- 底部按钮高度：40px (`h-10`)

#### 抽屉内信息卡片

```tsx
<div className="rounded-lg border border-slate-200 p-5 space-y-4">
  <div className="flex items-center gap-2">
    <span className="material-symbols-outlined text-slate-500 text-sm leading-none">info</span>
    <h3 className="text-sm font-semibold text-slate-900">基础信息</h3>
  </div>

  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-500">电邮</span>
      <span className="text-sm font-medium text-slate-900">kyle@wisepool.com.cn</span>
    </div>
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-500">姓名</span>
      <span className="text-sm font-medium text-slate-900">Kyle Chen</span>
    </div>
  </div>
</div>
```

**规格**：
- 圆角：8px (`rounded-lg`)
- 边框：1px solid slate-200
- 内距离：20px (`p-5`)
- 标题间距：16px (`space-y-4`)
- 信息行间距：12px (`space-y-3`)
- 标签颜色：slate-500
- 内容颜色：slate-900 + font-medium

### 5.6 对话框 (Dialog)

```tsx
<Dialog open={open} onOpenChange={onOpenChange}>
  <DialogContent className="sm:max-w-md">
    <DialogHeader>
      <DialogTitle>新增代币</DialogTitle>
    </DialogHeader>

    <div className="space-y-4 py-4">
      {/* 表单字段 */}
      <div className="space-y-2">
        <Label htmlFor="name">Token 名称 <span className="text-red-500">*</span></Label>
        <Input id="name" placeholder="请输入Token名称" />
      </div>
    </div>

    <DialogFooter className="gap-2">
      <Button variant="outline" onClick={handleCancel}>取消</Button>
      <Button onClick={handleSubmit} className="bg-brand-gradient">提交</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**规格**：
- 宽度：最大 448px (`sm:max-w-md`)
- 表单字段间距：16px (`space-y-4`)
- 标签与输入框间距：8px (`space-y-2`)
- 按钮间距：8px (`gap-2`)

### 5.7 导航项 (Navigation)

```tsx
<Link
  href="/account"
  className={`flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all ${
    isActive ? 'sidebar-active' : ''
  }`}
>
  <span className="material-symbols-outlined text-[22px]">manage_accounts</span>
  <span className="text-sm font-medium">资产管理</span>
</Link>
```

**规格**：
- 内距离：12px 水平，10px 垂直 (`px-3 py-2.5`)
- 圆角：8px (`rounded-lg`)
- 图标大小：22px (`text-[22px]`)
- 文字大小：14px (`text-sm`)
- 文字字重：500 (`font-medium`)
- 图文间距：12px (`gap-3`)

**激活态**：
```css
.sidebar-active {
  background: linear-gradient(90deg, #2563eb 0%, #3b82f6 100%);
  color: white;
  box-shadow: 0 4px 14px 0 rgb(37 99 235 / 0.25);
}
```

**渲染态**：
- 文字：slate-600 → slate-900
- 背景：透明 → slate-50

### 5.8 分页 (Pagination)

```tsx
<div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-white">
  <span className="text-sm text-slate-500">共 {total} 条记录</span>

  <div className="flex items-center gap-4">
    <Button
      variant="outline"
      size="sm"
      disabled={currentPage === 1}
      className="h-9 px-3 border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all text-xs"
    >
      上一页
    </Button>

    <div className="flex items-center gap-2">
      <span className="text-sm text-slate-500">第</span>
      <Input
        type="number"
        value={currentPage}
        className="w-16 h-9 text-center text-sm border-slate-200 rounded-md"
      />
      <span className="text-sm text-slate-500">/ {totalPages} 页</span>
    </div>

    <Button
      variant="outline"
      size="sm"
      disabled={currentPage === totalPages}
      className="h-9 px-3 border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all text-xs"
    >
      下一页
    </Button>
  </div>
</div>
```

**规格**：
- 高度：自动（py-4）
- 内距离：24px 水平 (`px-6`)
- 按钮高度：36px (`h-9`)
- 页码输入框宽度：64px (`w-16`)
- 间距：16px (`gap-4`)

---

### 5.9 标签页 (Tabs)

页面级内容切换使用 `AppTabsList` + `AppTabsTrigger` 组件（`src/components/ui/`）。

```tsx
<AppTabsList>
  <AppTabsTrigger value="tab1">
    <Icon className="w-4 h-4" />
    标签一
  </AppTabsTrigger>
  <AppTabsTrigger value="tab2">
    标签二
  </AppTabsTrigger>
</AppTabsList>
```

**非激活态**：
```
h-9 px-4 text-sm font-medium text-slate-600 bg-white
hover:bg-slate-50 rounded-lg transition-all
inline-flex items-center gap-2 border border-slate-200
```

**激活态**：
```
h-9 px-4 text-sm font-bold text-white bg-brand-gradient
hover:opacity-90 rounded-lg transition-all
inline-flex items-center gap-2 border-0
```

**规格**：
- 高度：36px（`h-9`）
- 圆角：8px（`rounded-lg`）
- 间距：12px（`gap-3`，由 `AppTabsList` 控制）
- 阴影：**无**（Tab 场景不使用按钮阴影）
- 激活背景：品牌渐变（`--brand-gradient`）
- 激活 hover：透明度 90%（`hover:opacity-90`）

---

## 6. 交互规范

### 6.1 渲染效果

| 元素 | 效果 | 代码 |
|------|------|------|
| 按钮（品牌） | 透明度降低 | `hover:opacity-90` |
| 按钮（次要） | 背景变浅 | `hover:bg-slate-50` |
| 按钮（文字） | 颜色变蓝 + 背景 | `hover:text-[#2563eb] hover:bg-blue-50` |
| 导航项 | 文字变深 + 背景 | `hover:text-slate-900 hover:bg-slate-50` |
| 表格行 | 背景变浅 | `hover:bg-slate-50` |
| 链接 | 颜色变深 | `hover:text-slate-900` |

### 6.2 激活效果

```tsx
// 统一使用缩放
active:scale-[0.98]  // 略微缩小

// 或使用
active:opacity-80    // 透明度降低
```

### 6.3 聚焦效果

```tsx
// 输入框聚焦
focus:border-[#2563eb]
focus:ring-1
focus:ring-[#2563eb]
focus:ring-offset-0

// 按钮聚焦
focus-visible:ring-2
focus-visible:ring-[#2563eb]
focus-visible:ring-offset-2
```

### 6.4 禁用状态

```tsx
// 按钮禁用
disabled:opacity-50
disabled:cursor-not-allowed
disabled:pointer-events-none

// 输入框禁用
disabled:bg-slate-100
disabled:text-slate-400
disabled:cursor-not-allowed
```

### 6.5 过渡时长

| 类型 | 时长 | Tailwind |
|------|------|----------|
| 快速 | 150ms | `duration-150` |
| 标准 | 200ms | `duration-200` |
| 慢速 | 300ms | `duration-300` |

```tsx
// 颜色过渡
transition-colors  // 默认 150ms

// 全部过渡
transition-all     // 默认 150ms

// 自定义
transition-all duration-200
```

---

## 7. 动画规范

### 7.1 进入动画

```tsx
// 对话框进入
animate-in zoom-in-95 duration-200

// 抽屉进入（从右侧）
animate-in slide-in-from-right duration-300

// 下拉菜单进入
animate-in fade-in-0 zoom-in-95 duration-100

// Toast进入
animate-in slide-in-from-top-full duration-300
```

### 7.2 退出动画

```tsx
// 对话框退出
animate-out zoom-out-95 duration-200

// 抽屉退出
animate-out slide-out-to-right duration-300

// 下拉菜单退出
animate-out fade-out-0 zoom-out-95 duration-100

// Toast退出
animate-out slide-out-to-top-full duration-300
```

### 7.3 交互动画

```tsx
// 按钮点击
<Button className="transition-all active:scale-[0.98]">

// 卡片渲染
<div className="transition-all hover:shadow-md hover:-translate-y-0.5">

// 列表项展开
<div className="transition-all duration-200">
```

---

## 8. 页面模板

### 8.1 列表页模板

```tsx
export default function ListPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="h-16 bg-white px-8 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">页面标题</h2>
        <div className="flex items-center gap-3">
          <button className="h-9 px-4 text-sm font-medium text-slate-600 bg-white hover:bg-slate-50 rounded-lg transition-all flex items-center gap-2 border border-slate-200 shadow-sm">
            次要操作
          </button>
          <button className="h-9 px-4 text-sm font-bold text-white bg-brand-gradient hover:opacity-90 rounded-lg shadow-md shadow-blue-500/30 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-base">add</span>
            主要操作
          </button>
        </div>
      </header>

      {/* 内容 */}
      <div className="px-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* 标题栏 */}
          <div className="list-title-bar">
            <h3 className="list-title">列表标题</h3>
            <div className="flex items-center gap-2 ml-auto">
              {/* 筛选器 */}
              <div className="relative w-44">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input placeholder="搜索..." className="w-44 h-9 pl-10 border-slate-200" />
              </div>
            </div>
          </div>

          {/* 表格 */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="font-semibold text-slate-600 text-xs h-12">列1</TableHead>
                  <TableHead className="font-semibold text-slate-600 text-xs">列2</TableHead>
                  <TableHead className="font-semibold text-slate-600 text-xs text-center">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="hover:bg-slate-50 h-16">
                  <TableCell className="text-sm text-slate-900 font-medium">内容1</TableCell>
                  <TableCell className="text-sm text-slate-600">内容2</TableCell>
                  <TableCell className="text-center">
                    <button className="text-sm font-medium text-[#1f2937] hover:text-[#2563eb] hover:bg-blue-50 h-8 px-3 rounded inline-flex items-center transition-colors">
                      查看
                    </button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* 分页 */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200">
            <span className="text-sm text-slate-500">共 100 条记录</span>
            <div className="flex items-center gap-4">
              {/* 分页按钮 */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

### 8.2 详情抽屉模板

```tsx
export default function DetailDrawer({ open, onOpenChange, data }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col sm:max-w-md p-0">
        {/* 标题 */}
        <div className="px-5 pt-3 pb-[14px] border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">详情标题</h2>
        </div>

        {/* 内容 */}
        <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-3 pt-2">
          {/* 信息卡片 */}
          <div className="rounded-lg border border-slate-200 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-500 text-sm leading-none">info</span>
              <h3 className="text-sm font-semibold text-slate-900">基础信息</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">标签</span>
                <span className="text-sm font-medium text-slate-900">内容</span>
              </div>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center gap-3 p-4 border-t border-slate-200 bg-white">
          <button className="flex-1 h-10 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            取消
          </button>
          <button className="flex-1 h-10 text-sm font-bold text-white bg-brand-gradient rounded-lg shadow-md shadow-blue-500/30 hover:opacity-90 transition-all">
            确认
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
```

### 8.3 表单对话框模板

```tsx
export default function FormDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>表单标题</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* 必填字段 */}
          <div className="space-y-2">
            <Label>字段名 <span className="text-red-500">*</span></Label>
            <Input placeholder="请输入..." />
          </div>

          {/* 选填字段 */}
          <div className="space-y-2">
            <Label>字段名</Label>
            <Input placeholder="请输入..." />
          </div>

          {/* 下拉选择 */}
          <div className="space-y-2">
            <Label>选择项 <span className="text-red-500">*</span></Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="请选择..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">选项 1</SelectItem>
                <SelectItem value="2">选项 2</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button onClick={handleSubmit} className="bg-brand-gradient">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## 9. 常见问题

### Q1: 为什么颜色不统一?

**A**: 确保使用正确的 Tailwind 颜色类或 HEX 值:
- 文字主色: `text-slate-900` 或 `#0f172a`
- 正文色: `text-slate-600` 或 `#475569`
- 品牌色: `#2563eb`

### Q2: 为什么间距不一致?

**A**: 使用 Tailwind 的间距类而非自定义值:
- 页面内距离: `p-8` (32px)
- 卡片内距离: `p-5` (20px)
- 按钮内距离: `px-4` (16px)
- 元素间距: `gap-3` (12px) 或 `space-y-4` (16px)

### Q3: 为什么圆角不统一?

**A**: 遵循圆角规范:
- 按钮: `rounded-lg` (8px)
- 输入框: `rounded-md` (6px)
- 卡片: `rounded-xl` (12px)
- 标签: `rounded-full` (全圆)

### Q4: 为什么阴影效果不对?

**A**: 使用预定义的阴影类:
- 卡片: `shadow-sm`
- 下拉菜单: `shadow-lg`
- 品牌按钮: `shadow-md shadow-blue-500/30`

### Q5: 为什么渲染效果不明显?

**A**: 确保添加了 `transition-colors` 或 `transition-all`:
```tsx
<button className="hover:bg-slate-50 transition-colors">
```

---

## 10. 还原精度检查清单

### 色彩检查
- [ ] 使用正确的品牌色 (#2563eb)
- [ ] 文字颜色符合层级规范
- [ ] 背景色使用 slate 系列
- [ ] 边框色使用 slate-200

### 字体检查
- [ ] 使用 Inter + Noto Sans TC 字体
- [ ] 字号符合规范 (xs/sm/base/lg)
- [ ] 字重符合规范 (normal/medium/semibold/bold)
- [ ] 颜色符合文字层级

### 间距检查
- [ ] 页面内距离为 32px
- [ ] 卡片内距离为 20px
- [ ] 元素间距使用 gap/space-y
- [ ] 按钮内距离为 16px

### 圆角检查
- [ ] 按钮圆角为 8px
- [ ] 卡片圆角为 12px
- [ ] 输入框圆角为 6px
- [ ] 标签为全圆角

### 交互检查
- [ ] 所有可点击元素有渲染效果
- [ ] 按钮有激活效果 (scale-[0.98])
- [ ] 输入框有聚焦效果
- [ ] 过渡时长为 150-200ms

### 组件检查
- [ ] 表头高度 48px
- [ ] 表格行高度 64px
- [ ] 导航激活态有品牌渐变
- [ ] 按钮高度 36px (h-9)

---

## 版本记录

| 版本 | 日期 | 更新内容 |
|------|------|----------|
| v1.0 | 2025-03 | 初始版本 |
| v1.1 | 2026-04 | 新增 5.9 标签页 (Tabs) 组件规范 |

---

**重要提示**: 开发时请严格遵循本规范,确保设计还原精度达到 95% 以上。如有疑问,请参考现有组件实现。

# 权限控制使用指南

本文档详细说明如何在项目中使用权限控制功能。

---

## 📋 目录

1. [权限系统架构](#权限系统架构)
2. [在模板中控制按钮显示](#在模板中控制按钮显示)
3. [在 JS/TS 代码中检查权限](#在-jsts-代码中检查权限)
4. [路由权限控制](#路由权限控制)
5. [菜单权限控制](#菜单权限控制)
6. [完整示例](#完整示例)

---

## 权限系统架构

### 核心文件

- **`src/config/permissions.ts`** - 权限配置中心
  - 定义所有权限编码常量
  - 配置路由权限映射
  - 配置菜单权限映射

- **`src/store/permission.ts`** - 权限状态管理
  - 存储用户权限和角色
  - 提供权限检查方法

- **`src/directives/permission.ts`** - 权限指令
  - `v-perms` 指令用于模板中控制元素显示
  - `hasPermission()` 函数用于 JS/TS 代码中检查权限

- **`src/router/index.ts`** - 路由守卫
  - 在路由跳转时检查权限
  - 无权限时重定向

### 数据流

```
后端接口返回 user.permissions
         ↓
登录成功后存入 permissionStore
         ↓
路由守卫 / 菜单过滤 / 按钮显示
```

---

## 在模板中控制按钮显示

使用 `v-perms` 指令来控制元素的显示/隐藏。

### 1. 单个权限

只有拥有该权限的用户才能看到该元素。

```vue
<template>
  <!-- 只有有 token.create 权限的用户才能看到新增按钮 -->
  <button v-perms="'token.create'">新增代币</button>

  <!-- 只有有 user.manage 权限的用户才能看到编辑按钮 -->
  <button v-perms="'user.manage'">编辑账号</button>
</template>

<script setup lang="ts">
import { TOKEN_PERMISSIONS, USER_PERMISSIONS } from '@/config/permissions'
</script>
```

### 2. 多个权限（满足其中一个即可）

用户只要有其中一个权限，就能看到该元素。

```vue
<template>
  <!-- 用户有 token.create 或 token.update 任一权限即可看到 -->
  <button v-perms="['token.create', 'token.update']">
    代币操作
  </button>

  <!-- 用户有 token.view 或 token.manage 任一权限即可看到 -->
  <div v-perms="['token.view', 'token.manage']">
    代币列表
  </div>
</template>
```

### 3. 多个权限（需要全部拥有）

用户必须同时拥有所有指定权限才能看到该元素。

```vue
<template>
  <!-- 用户必须同时有 token.manage 和 token.mint.create 权限 -->
  <button v-perms="{ perms: ['token.manage', 'token.mint.create'], requireAll: true }">
    高级铸造
  </button>
</template>
```

### 4. 使用权限常量（推荐）

为了避免硬编码字符串，建议使用 `permissions.ts` 中定义的常量。

```vue
<script setup lang="ts">
import {
  TOKEN_PERMISSIONS,
  USER_PERMISSIONS,
  ASSET_PERMISSIONS,
  APPROVAL_PERMISSIONS,
} from '@/config/permissions'
</script>

<template>
  <div>
    <!-- 使用常量，有类型检查和自动补全 -->
    <button v-perms="TOKEN_PERMISSIONS.CREATE">新增代币</button>
    <button v-perms="TOKEN_PERMISSIONS.UPDATE">编辑代币</button>
    <button v-perms="TOKEN_PERMISSIONS.MINT_CREATE">铸造代币</button>
    <button v-perms="TOKEN_PERMISSIONS.BURN_CREATE">销毁代币</button>

    <button v-perms="USER_PERMISSIONS.MANAGE">账号管理</button>
    <button v-perms="ASSET_PERMISSIONS.MANAGE">资产管理</button>

    <button v-perms="APPROVAL_PERMISSIONS.APPROVE">审批</button>
  </div>
</template>
```

---

## 在 JS/TS 代码中检查权限

当需要在 JavaScript/TypeScript 代码中执行权限检查时（例如，根据权限决定是否调用 API），使用 `hasPermission()` 函数。

### 1. 使用工具函数

```vue
<script setup lang="ts">
import { hasPermission } from '@/directives/permission'
import { TOKEN_PERMISSIONS, APPROVAL_PERMISSIONS } from '@/config/permissions'

// 检查单个权限
function handleCreate() {
  if (!hasPermission(TOKEN_PERMISSIONS.CREATE)) {
    alert('您没有新增代币的权限')
    return
  }

  // 执行创建逻辑
  createToken()
}

// 检查多个权限（满足其中一个即可）
function handleOperation() {
  if (!hasPermission([TOKEN_PERMISSIONS.CREATE, TOKEN_PERMISSIONS.UPDATE])) {
    alert('您没有操作代币的权限')
    return
  }

  // 执行操作逻辑
}

// 检查多个权限（需要全部拥有）
function handleAdvancedOperation() {
  if (!hasPermission([TOKEN_PERMISSIONS.MANAGE, TOKEN_PERMISSIONS.MINT_CREATE], true)) {
    alert('您没有执行此高级操作的权限')
    return
  }

  // 执行高级操作逻辑
}
</script>
```

### 2. 使用 Store

```vue
<script setup lang="ts">
import { usePermissionStore } from '@/store/permission'
import { TOKEN_PERMISSIONS } from '@/config/permissions'

const permissionStore = usePermissionStore()

// 检查权限
if (permissionStore.hasPermission(TOKEN_PERMISSIONS.CREATE)) {
  // 有权限的逻辑
}

// 获取所有权限
console.log(permissionStore.permissions) // ['token.view', 'token.create', ...]

// 获取所有角色
console.log(permissionStore.roles) // ['TOKEN_MANAGER']
</script>
```

### 3. 条件渲染

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { hasPermission } from '@/directives/permission'
import { TOKEN_PERMISSIONS, APPROVAL_PERMISSIONS } from '@/config/permissions'

// 计算属性
const canCreateToken = computed(() => hasPermission(TOKEN_PERMISSIONS.CREATE))
const canApprove = computed(() => hasPermission(APPROVAL_PERMISSIONS.APPROVE))
const canManageToken = computed(() => hasPermission(TOKEN_PERMISSIONS.MANAGE))
</script>

<template>
  <div>
    <!-- 方式1: 使用 v-if -->
    <button v-if="canCreateToken">新增代币</button>

    <!-- 方式2: 使用 v-perms 指令（推荐） -->
    <button v-perms="TOKEN_PERMISSIONS.CREATE">新增代币</button>

    <!-- 显示不同内容 -->
    <div v-if="canManageToken">
      <h3>代币管理面板</h3>
      <!-- 管理员内容 -->
    </div>
    <div v-else>
      <h3>代币查看面板</h3>
      <!-- 普通用户内容 -->
    </div>
  </div>
</template>
```

---

## 路由权限控制

路由权限在 `src/config/permissions.ts` 中配置，在 `src/router/index.ts` 中自动检查。

### 配置路由权限

在 `permissions.ts` 中配置：

```typescript
export const ROUTE_PERMISSIONS: Record<string, PermissionCode[]> = {
  // 账号管理 - 需要 user.manage 权限
  '/account': [USER_PERMISSIONS.MANAGE],

  // 多签管理 - 需要 user.manage 权限
  '/multisig': [USER_PERMISSIONS.MANAGE],

  // 代币管理 - 需要 token.view 权限（查看或管理都可以）
  '/token-list': [TOKEN_PERMISSIONS.VIEW],

  // 资产管理 - 需要 asset.manage 权限
  '/asset': [ASSET_PERMISSIONS.MANAGE],

  // 审核管理 - 需要 approval.view 权限
  '/approval': [APPROVAL_PERMISSIONS.VIEW],
}
```

### 路由守卫行为

- 用户访问需要权限的路由时，系统自动检查权限
- 如果无权限，自动重定向到第一个有权限的页面
- 支持动态路由（如 `/token-list/:id`），会匹配父路由的权限

---

## 菜单权限控制

菜单项会根据用户权限自动过滤，无权限的菜单不会显示。

### 配置菜单权限

在 `permissions.ts` 中配置：

```typescript
export const MENU_PERMISSIONS: MenuPermission[] = [
  {
    path: '/account',
    permissions: [USER_PERMISSIONS.MANAGE],
  },
  {
    path: '/token-list',
    permissions: [TOKEN_PERMISSIONS.VIEW],
  },
  // ...
]
```

### 自动过滤

在 `DashboardLayout.vue` 中，菜单项会自动过滤：

```typescript
// 根据权限过滤菜单项
const navItems = computed(() => {
  return allNavItems.filter(item =>
    shouldShowMenu(item.to, permissionStore.permissions)
  )
})
```

---

## 完整示例

### 代币详情页面示例

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { hasPermission } from '@/directives/permission'
import { usePermissionStore } from '@/store/permission'
import {
  TOKEN_PERMISSIONS,
  APPROVAL_PERMISSIONS,
} from '@/config/permissions'

const permissionStore = usePermissionStore()

// 代币数据
const token = ref({
  id: '1',
  name: 'USDT',
  symbol: 'USDT',
  totalSupply: 1000000,
})

// 权限检查
const canEdit = computed(() => hasPermission(TOKEN_PERMISSIONS.UPDATE))
const canMint = computed(() => hasPermission(TOKEN_PERMISSIONS.MINT_CREATE))
const canBurn = computed(() => hasPermission(TOKEN_PERMISSIONS.BURN_CREATE))

// 编辑代币
function handleEdit() {
  if (!hasPermission(TOKEN_PERMISSIONS.UPDATE)) {
    alert('您没有编辑代币的权限')
    return
  }

  // 执行编辑逻辑
  console.log('编辑代币')
}

// 铸造代币
function handleMint() {
  if (!hasPermission(TOKEN_PERMISSIONS.MINT_CREATE)) {
    alert('您没有铸造代币的权限')
    return
  }

  // 执行铸造逻辑
  console.log('铸造代币')
}

// 销毁代币
function handleBurn() {
  if (!hasPermission(TOKEN_PERMISSIONS.BURN_CREATE)) {
    alert('您没有销毁代币的权限')
    return
  }

  // 执行销毁逻辑
  console.log('销毁代币')
}
</script>

<template>
  <div class="token-detail">
    <div class="header">
      <h1>{{ token.name }} ({{ token.symbol }})</h1>

      <!-- 方式1: 使用 v-perms 指令（推荐） -->
      <div class="actions">
        <button v-perms="TOKEN_PERMISSIONS.UPDATE" @click="handleEdit">
          编辑代币
        </button>
        <button v-perms="TOKEN_PERMISSIONS.MINT_CREATE" @click="handleMint">
          铸造
        </button>
        <button v-perms="TOKEN_PERMISSIONS.BURN_CREATE" @click="handleBurn">
          销毁
        </button>
      </div>

      <!-- 方式2: 使用 v-if（备用） -->
      <div class="actions-alt">
        <button v-if="canEdit" @click="handleEdit">编辑代币</button>
        <button v-if="canMint" @click="handleMint">铸造</button>
        <button v-if="canBurn" @click="handleBurn">销毁</button>
      </div>
    </div>

    <div class="content">
      <div class="info">
        <div class="info-item">
          <span class="label">代币ID:</span>
          <span class="value">{{ token.id }}</span>
        </div>
        <div class="info-item">
          <span class="label">代币名称:</span>
          <span class="value">{{ token.name }}</span>
        </div>
        <div class="info-item">
          <span class="label">代币符号:</span>
          <span class="value">{{ token.symbol }}</span>
        </div>
        <div class="info-item">
          <span class="label">总供应量:</span>
          <span class="value">{{ token.totalSupply }}</span>
        </div>
      </div>

      <!-- 发行管理区域 - 需要管理权限 -->
      <div v-perms="TOKEN_PERMISSIONS.MANAGE" class="issuance-section">
        <h2>发行管理</h2>
        <div class="issuance-actions">
          <button v-perms="TOKEN_PERMISSIONS.MINT_CREATE">
            接收（铸造）
          </button>
          <button v-perms="TOKEN_PERMISSIONS.BURN_CREATE">
            销毁
          </button>
        </div>
      </div>

      <!-- 审批历史 - 需要查看审批权限 -->
      <div v-perms="APPROVAL_PERMISSIONS.VIEW" class="approval-history">
        <h2>审批历史</h2>
        <!-- 审批历史列表 -->
      </div>
    </div>
  </div>
</template>
```

### 账号管理页面示例

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { hasPermission } from '@/directives/permission'
import { USER_PERMISSIONS } from '@/config/permissions'

// 账号列表
const accounts = ref([
  { id: '1', email: 'admin@example.com', status: 'active' },
  { id: '2', email: 'user@example.com', status: 'inactive' },
])

// 新增账号
function handleCreate() {
  if (!hasPermission(USER_PERMISSIONS.MANAGE)) {
    alert('您没有新增账号的权限')
    return
  }

  console.log('新增账号')
}

// 编辑账号
function handleEdit(id: string) {
  if (!hasPermission(USER_PERMISSIONS.MANAGE)) {
    alert('您没有编辑账号的权限')
    return
  }

  console.log('编辑账号', id)
}

// 重置2FA
function handleReset2FA(id: string) {
  if (!hasPermission(USER_PERMISSIONS.MANAGE)) {
    alert('您没有重置2FA的权限')
    return
  }

  console.log('重置2FA', id)
}
</script>

<template>
  <div class="account-management">
    <div class="header">
      <h1>账号管理</h1>

      <!-- 新增账号按钮 - 只有管理员可见 -->
      <button v-perms="USER_PERMISSIONS.MANAGE" @click="handleCreate">
        新增账号
      </button>
    </div>

    <!-- 账号列表 -->
    <div class="account-list">
      <div v-for="account in accounts" :key="account.id" class="account-item">
        <div class="account-info">
          <span>{{ account.email }}</span>
          <span :class="account.status">{{ account.status }}</span>
        </div>

        <!-- 操作按钮 - 只有管理员可见 -->
        <div class="account-actions">
          <button v-perms="USER_PERMISSIONS.MANAGE" @click="handleEdit(account.id)">
            编辑
          </button>
          <button v-perms="USER_PERMISSIONS.MANAGE" @click="handleReset2FA(account.id)">
            重置2FA
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
```

---

## 常见问题

### 1. 为什么我的权限控制不生效？

- 确保已登录且完成2FA验证
- 检查 `permissionStore` 中是否有权限数据（`console.log(permissionStore.permissions)`）
- 确认后端接口返回的权限编码与前端配置一致

### 2. 如何调试权限？

```typescript
import { usePermissionStore } from '@/store/permission'

const permissionStore = usePermissionStore()

// 打印当前用户的所有权限
console.log('用户权限:', permissionStore.permissions)

// 打印当前用户的所有角色
console.log('用户角色:', permissionStore.roles)

// 检查是否有特定权限
console.log('是否有创建代币权限:', permissionStore.hasPermission('token.create'))
```

### 3. v-perms 和 v-if 有什么区别？

- **`v-perms`**: 专门用于权限控制，自动从 store 获取权限，代码更简洁
- **`v-if`**: 需要手动调用权限检查函数，适合需要更复杂逻辑的场景

推荐优先使用 `v-perms`，只在需要复杂逻辑时使用 `v-if`。

### 4. 如何添加新的权限？

1. 在 `src/config/permissions.ts` 中添加新的权限常量
2. 在 `ROUTE_PERMISSIONS` 或 `MENU_PERMISSIONS` 中配置路由/菜单权限
3. 在页面中使用 `v-perms` 指令或 `hasPermission()` 函数

---

## 最佳实践

1. **使用权限常量** - 避免硬编码字符串，使用 `permissions.ts` 中的常量
2. **优先使用指令** - 在模板中优先使用 `v-perms` 指令，代码更简洁
3. **双重检查** - 在按钮显示和点击事件中都进行权限检查
4. **提供反馈** - 无权限时给用户明确的提示信息
5. **测试不同角色** - 确保不同权限级别的用户看到正确的内容

---

## 权限编码速查表

### 用户管理
- `user.manage` - 账号管理（全部用户管理功能）

### 代币管理
- `token.view` - 查看代币
- `token.create` - 新增代币
- `token.update` - 编辑代币
- `token.manage` - 代币管理
- `token.mint.create` - 发起铸造
- `token.burn.create` - 发起销毁
- `token.contract.create` - 新增合约
- `token.issuance.create` - 发行代币

### 资产管理
- `asset.manage` - 资产管理（转账、分发）

### 审核管理
- `approval.view` - 查看审批
- `approval.approve` - 审批操作（通过、驳回）

# 权限控制实现总结

## ✅ 已完成的工作

根据您提供的权限对照字典，我已经为项目实现了完整的权限控制系统。以下是已完成的内容：

---

## 📁 新增/修改的文件

### 1. **权限配置文件**
- **文件**: `src/config/permissions.ts`
- **功能**:
  - 定义所有权限编码常量（USER_PERMISSIONS, TOKEN_PERMISSIONS, ASSET_PERMISSIONS, APPROVAL_PERMISSIONS）
  - 配置路由权限映射（ROUTE_PERMISSIONS）
  - 配置菜单权限映射（MENU_PERMISSIONS）
  - 提供权限工具函数

### 2. **路由权限守卫**
- **文件**: `src/router/index.ts`
- **修改内容**:
  - 导入权限配置 `getRoutePermissions`
  - 在 `beforeEach` 守卫中添加权限检查逻辑
  - 无权限时自动重定向到第一个有权限的页面
  - 支持动态路由权限检查

### 3. **菜单权限过滤**
- **文件**: `src/components/layout/DashboardLayout.vue`
- **修改内容**:
  - 导入 `usePermissionStore` 和 `shouldShowMenu`
  - 将 `navItems` 改为 `allNavItems`
  - 添加 `navItems` computed，根据用户权限自动过滤菜单
  - 无权限的菜单项不会显示

### 4. **权限持久化存储**
- **文件**: `src/store/permission.ts`
- **修改内容**:
  - 添加 localStorage 持久化存储
  - 页面刷新后自动恢复权限数据
  - 登出时自动清除 localStorage
  - 详细说明请查看 [PERMISSIONS_STORAGE.md](PERMISSIONS_STORAGE.md)

### 5. **已有的权限基础设施**（已存在）
- **`src/store/permission.ts`** - 权限状态管理 Store（已增强：支持 localStorage）
- **`src/directives/permission.ts`** - v-perms 指令和 hasPermission 工具函数
- **`src/components/PermissionExample.vue`** - 权限使用示例组件

### 6. **使用文档**
- **`PERMISSIONS_USAGE.md`** - 完整的权限控制使用指南
- **`PERMISSIONS_STORAGE.md`** - 权限数据存储机制说明（新增）
- **`PERMISSIONS_QUICKSTART.md`** - 快速开始指南

---

## 🎯 权限控制功能

### 1. **页面级权限控制**（路由守卫）

在 `src/config/permissions.ts` 中配置：

```typescript
export const ROUTE_PERMISSIONS: Record<string, PermissionCode[]> = {
  '/account': [USER_PERMISSIONS.MANAGE],      // 账号管理
  '/multisig': [USER_PERMISSIONS.MANAGE],     // 多签管理
  '/token-list': [TOKEN_PERMISSIONS.VIEW],    // 代币管理
  '/asset': [ASSET_PERMISSIONS.MANAGE],       // 资产管理
  '/approval': [APPROVAL_PERMISSIONS.VIEW],   // 审核管理
}
```

**行为**：
- 用户访问需要权限的页面时，系统自动检查
- 无权限时重定向到第一个有权限的页面
- 支持动态路由（如 `/token-list/:id`）

### 2. **菜单级权限控制**（自动过滤）

侧边栏菜单会根据用户权限自动过滤：

```typescript
// DashboardLayout.vue 中的实现
const navItems = computed(() => {
  return allNavItems.filter(item =>
    shouldShowMenu(item.to, permissionStore.permissions)
  )
})
```

**行为**：
- 用户只能看到自己有权限访问的菜单项
- 无权限的菜单项自动隐藏

### 3. **按钮级权限控制**（指令和函数）

#### 使用 `v-perms` 指令（推荐）

```vue
<!-- 单个权限 -->
<button v-perms="TOKEN_PERMISSIONS.CREATE">新增代币</button>

<!-- 多个权限（满足其中一个） -->
<button v-perms="[TOKEN_PERMISSIONS.CREATE, TOKEN_PERMISSIONS.UPDATE]">
  代币操作
</button>

<!-- 多个权限（需要全部） -->
<button v-perms="{ perms: ['token.manage', 'token.mint.create'], requireAll: true }">
  高级铸造
</button>
```

#### 使用 `hasPermission()` 函数

```typescript
import { hasPermission } from '@/directives/permission'

function handleCreate() {
  if (!hasPermission(TOKEN_PERMISSIONS.CREATE)) {
    alert('您没有新增代币的权限')
    return
  }
  // 执行创建逻辑
}
```

---

## 📋 权限编码对照表

### 用户管理
| 权限编码 | 说明 | 常量名 |
|---------|------|--------|
| `user.manage` | 用户管理（全部功能） | `USER_PERMISSIONS.MANAGE` |

### 代币管理
| 权限编码 | 说明 | 常量名 |
|---------|------|--------|
| `token.view` | 查看代币 | `TOKEN_PERMISSIONS.VIEW` |
| `token.create` | 新增代币 | `TOKEN_PERMISSIONS.CREATE` |
| `token.update` | 编辑代币 | `TOKEN_PERMISSIONS.UPDATE` |
| `token.manage` | 代币管理 | `TOKEN_PERMISSIONS.MANAGE` |
| `token.mint.create` | 发起铸造 | `TOKEN_PERMISSIONS.MINT_CREATE` |
| `token.burn.create` | 发起销毁 | `TOKEN_PERMISSIONS.BURN_CREATE` |
| `token.contract.create` | 新增合约 | `TOKEN_PERMISSIONS.CONTRACT_CREATE` |
| `token.issuance.create` | 发行代币 | `TOKEN_PERMISSIONS.ISSUANCE_CREATE` |

### 资产管理
| 权限编码 | 说明 | 常量名 |
|---------|------|--------|
| `asset.manage` | 资产管理 | `ASSET_PERMISSIONS.MANAGE` |

### 审核管理
| 权限编码 | 说明 | 常量名 |
|---------|------|--------|
| `approval.view` | 查看审批 | `APPROVAL_PERMISSIONS.VIEW` |
| `approval.approve` | 审批操作 | `APPROVAL_PERMISSIONS.APPROVE` |

---

## 🔧 如何在页面中使用

### 1. 代币详情页示例

```vue
<script setup lang="ts">
import { hasPermission } from '@/directives/permission'
import { TOKEN_PERMISSIONS } from '@/config/permissions'

function handleEdit() {
  if (!hasPermission(TOKEN_PERMISSIONS.UPDATE)) {
    alert('您没有编辑代币的权限')
    return
  }
  // 执行编辑逻辑
}
</script>

<template>
  <div>
    <h1>代币详情</h1>

    <!-- 按钮权限控制 -->
    <button v-perms="TOKEN_PERMISSIONS.UPDATE" @click="handleEdit">
      编辑代币
    </button>
    <button v-perms="TOKEN_PERMISSIONS.MINT_CREATE">
      铸造
    </button>
    <button v-perms="TOKEN_PERMISSIONS.BURN_CREATE">
      销毁
    </button>

    <!-- 区域权限控制 -->
    <div v-perms="TOKEN_PERMISSIONS.MANAGE" class="admin-section">
      <h2>发行管理</h2>
      <button v-perms="TOKEN_PERMISSIONS.MINT_CREATE">接收（铸造）</button>
      <button v-perms="TOKEN_PERMISSIONS.BURN_CREATE">销毁</button>
    </div>
  </div>
</template>
```

### 2. 账号管理页示例

```vue
<script setup lang="ts">
import { hasPermission } from '@/directives/permission'
import { USER_PERMISSIONS } from '@/config/permissions'

function handleCreate() {
  if (!hasPermission(USER_PERMISSIONS.MANAGE)) {
    alert('您没有新增账号的权限')
    return
  }
  // 执行创建逻辑
}
</script>

<template>
  <div>
    <h1>账号管理</h1>

    <!-- 新增按钮 - 只有管理员可见 -->
    <button v-perms="USER_PERMISSIONS.MANAGE" @click="handleCreate">
      新增账号
    </button>

    <!-- 账号列表 -->
    <div v-for="account in accounts" :key="account.id">
      <span>{{ account.email }}</span>

      <!-- 操作按钮 - 只有管理员可见 -->
      <button v-perms="USER_PERMISSIONS.MANAGE">编辑</button>
      <button v-perms="USER_PERMISSIONS.MANAGE">重置2FA</button>
    </div>
  </div>
</template>
```

### 3. 审核详情页示例

```vue
<script setup lang="ts">
import { APPROVAL_PERMISSIONS } from '@/config/permissions'
</script>

<template>
  <div>
    <h1>审核详情</h1>

    <!-- 审批按钮 - 只有有审批权限的用户可见 -->
    <button v-perms="APPROVAL_PERMISSIONS.APPROVE">
      通过
    </button>
    <button v-perms="APPROVAL_PERMISSIONS.APPROVE">
      驳回
    </button>
  </div>
</template>
```

---

## 📝 页面-权限对照表

| 页面路径 | 页面名称 | 需要权限 | 说明 |
|---------|---------|---------|------|
| `/account` | 账号管理 | `user.manage` | 仅管理员可见 |
| `/account/:id` | 账号详情 | `user.manage` | 仅管理员可见 |
| `/multisig` | 多签管理 | `user.manage` | 仅管理员可见 |
| `/multisig/:id` | 多签详情 | `user.manage` | 仅管理员可见 |
| `/token-list` | 代币管理 | `token.view` | 代币管理员可见 |
| `/token-list/:id` | 代币详情 | `token.view` | 代币管理员可见 |
| `/asset` | 资产管理 | `asset.manage` | 资产管理员可见 |
| `/approval` | 审核管理 | `approval.view` | 所有操作员可见 |
| `/approval/:id` | 审核详情 | `approval.view` | 所有操作员可见 |

---

## 📚 按钮-权限对照表

### 账号管理页面 (`/account`)
| 按钮 | 权限编码 | 常量 |
|-----|---------|------|
| 新增账号 | `user.manage` | `USER_PERMISSIONS.MANAGE` |
| 操作日志 | `user.manage` | `USER_PERMISSIONS.MANAGE` |
| 查看详情 | `user.manage` | `USER_PERMISSIONS.MANAGE` |

### 账号详情页面 (`/account/:id`)
| 按钮 | 权限编码 | 常量 |
|-----|---------|------|
| 编辑状态 | `user.manage` | `USER_PERMISSIONS.MANAGE` |
| 编辑权限 | `user.manage` | `USER_PERMISSIONS.MANAGE` |
| 重置2FA | `user.manage` | `USER_PERMISSIONS.MANAGE` |
| 删除账号 | `user.manage` | `USER_PERMISSIONS.MANAGE` |

### 代币管理页面 (`/token-list`)
| 按钮 | 权限编码 | 常量 |
|-----|---------|------|
| 新增代币 | `token.create` | `TOKEN_PERMISSIONS.CREATE` |
| 查看详情 | `token.view` | `TOKEN_PERMISSIONS.VIEW` |

### 代币详情页面 (`/token-list/:id`)
| 按钮 | 权限编码 | 常量 |
|-----|---------|------|
| 编辑代币 | `token.update` | `TOKEN_PERMISSIONS.UPDATE` |
| 发行管理 | `token.manage` | `TOKEN_PERMISSIONS.MANAGE` |
| 接收（铸造） | `token.mint.create` | `TOKEN_PERMISSIONS.MINT_CREATE` |
| 销毁 | `token.burn.create` | `TOKEN_PERMISSIONS.BURN_CREATE` |

### 审核管理页面 (`/approval`)
| 按钮 | 权限编码 | 常量 |
|-----|---------|------|
| 查看详情 | `approval.view` | `APPROVAL_PERMISSIONS.VIEW` |

### 审核详情页面 (`/approval/:id`)
| 按钮 | 权限编码 | 常量 |
|-----|---------|------|
| 通过 | `approval.approve` | `APPROVAL_PERMISSIONS.APPROVE` |
| 驳回 | `approval.approve` | `APPROVAL_PERMISSIONS.APPROVE` |

---

## 🔍 调试权限

如果权限控制不生效，可以使用以下方法调试：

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

---

## 🎓 最佳实践

1. **使用权限常量**：始终使用 `permissions.ts` 中定义的常量，避免硬编码字符串
   ```vue
   <!-- ✅ 推荐 -->
   <button v-perms="TOKEN_PERMISSIONS.CREATE">新增</button>

   <!-- ❌ 不推荐 -->
   <button v-perms="'token.create'">新增</button>
   ```

2. **优先使用指令**：在模板中优先使用 `v-perms` 指令，代码更简洁
   ```vue
   <!-- ✅ 推荐 -->
   <button v-perms="TOKEN_PERMISSIONS.CREATE">新增</button>

   <!-- ⚠️ 仅在需要复杂逻辑时使用 -->
   <button v-if="canCreate && someOtherCondition">新增</button>
   ```

3. **双重检查**：在按钮显示和点击事件中都进行权限检查
   ```vue
   <button v-perms="TOKEN_PERMISSIONS.CREATE" @click="handleCreate">
     新增
   </button>

   <script>
   function handleCreate() {
     if (!hasPermission(TOKEN_PERMISSIONS.CREATE)) {
       alert('无权限')
       return
     }
     // 执行逻辑
   }
   </script>
   ```

4. **提供反馈**：无权限时给用户明确的提示
   ```typescript
   if (!hasPermission(TOKEN_PERMISSIONS.CREATE)) {
     toast.error('您没有新增代币的权限')
     return
   }
   ```

---

## 📖 参考文档

- **详细使用指南**: [PERMISSIONS_USAGE.md](./PERMISSIONS_USAGE.md)
- **示例组件**: [src/components/PermissionExample.vue](./src/components/PermissionExample.vue)
- **权限配置**: [src/config/permissions.ts](./src/config/permissions.ts)
- **权限 Store**: [src/store/permission.ts](./src/store/permission.ts)
- **权限指令**: [src/directives/permission.ts](./src/directives/permission.ts)

---

## ✨ 下一步

现在您可以在各个页面中使用权限控制了：

1. **在页面模板中**：使用 `v-perms` 指令控制按钮显示
2. **在 JS/TS 代码中**：使用 `hasPermission()` 函数检查权限
3. **路由和菜单**：已自动根据权限过滤，无需额外配置

如果需要添加新的权限：
1. 在 `src/config/permissions.ts` 中添加新的权限常量
2. 在 `ROUTE_PERMISSIONS` 或 `MENU_PERMISSIONS` 中配置（如需要）
3. 在页面中使用新的权限常量

权限系统已完全实现并可直接使用！🎉

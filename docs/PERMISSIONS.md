# 权限管理系统使用指南

## 概述

本项目已集成权限管理系统,支持基于用户权限控制页面元素的显示/隐藏。

## 权限存储

用户登录成功后,系统会自动将 `data.user.permissions` 存储到 Pinia store 中,无需手动处理。

## 使用方式

### 1. 在模板中使用 `v-perms` 指令

#### 单个权限

只有拥有该权限的用户才能看到元素:

```vue
<template>
  <!-- 只有拥有 token.create 权限的用户才能看到此按钮 -->
  <button v-perms="'token.create'">创建代币</button>

  <!-- 只有拥有 token.mint.create 权限的用户才能看到此按钮 -->
  <button v-perms="'token.mint.create'">铸造代币</button>
</template>
```

#### 多个权限(OR 逻辑 - 有其中一个即可)

用户拥有数组中**任意一个**权限即可看到元素:

```vue
<template>
  <!-- 用户有 token.view 或 token.manage 其中一个权限即可看到 -->
  <div v-perms="['token.view', 'token.manage']">
    代币信息内容
  </div>

  <!-- 用户有创建或更新权限即可操作 -->
  <button v-perms="['token.create', 'token.update']">
    操作代币
  </button>
</template>
```

#### 多个权限(AND 逻辑 - 需要全部)

用户必须拥有**所有**指定的权限才能看到元素:

```vue
<template>
  <!-- 用户必须同时拥有 token.create 和 token.manage 权限 -->
  <button v-perms="{ perms: ['token.create', 'token.manage'], requireAll: true }">
    高级操作
  </button>

  <!-- 用户必须同时拥有铸造和销毁权限 -->
  <button v-perms="{
    perms: ['token.mint.create', 'token.burn.create'],
    requireAll: true
  }">
    高级代币操作
  </button>
</template>
```

### 2. 在 JavaScript/TypeScript 代码中使用

#### 导入工具函数

```typescript
import { hasPermission, hasRole } from '@/directives/permission'
```

#### 检查单个权限

```typescript
if (hasPermission('token.create')) {
  // 用户有 token.create 权限
  console.log('可以创建代币')
}
```

#### 检查多个权限(OR 逻辑)

```typescript
// 用户有其中一个权限即可
if (hasPermission(['token.create', 'token.update'])) {
  // 用户有创建或更新权限
  navigateToTokenManagement()
}
```

#### 检查多个权限(AND 逻辑)

```typescript
// 用户必须拥有所有权限
if (hasPermission(['token.create', 'token.manage'], true)) {
  // 用户同时拥有创建和管理权限
  showAdvancedOptions()
}
```

#### 在 Vue 组件的 script setup 中使用

```vue
<script setup lang="ts">
import { hasPermission } from '@/directives/permission'
import { usePermissionStore } from '@/store/permission'

// 方式 1: 使用工具函数
const canCreateToken = hasPermission('token.create')
const canManageToken = hasPermission(['token.manage', 'token.update'])

// 方式 2: 直接使用 store
const permissionStore = usePermissionStore()
const canMint = permissionStore.hasPermission('token.mint.create')
const allPermissions = permissionStore.permissions

// 在函数中使用
function handleOperation() {
  if (hasPermission('token.burn.create')) {
    // 执行销毁操作
  } else {
    alert('您没有权限执行此操作')
  }
}
</script>

<template>
  <div>
    <button v-if="canCreateToken">创建代币</button>
    <button v-perms="'token.mint.create'">铸造代币</button>
  </div>
</template>
```

### 3. 在路由守卫中使用

```typescript
// router/index.ts
import { usePermissionStore } from '@/store/permission'

router.beforeEach((to, from, next) => {
  const permissionStore = usePermissionStore()

  // 检查路由权限
  const requiredPermission = to.meta.permission as string | undefined

  if (requiredPermission && !permissionStore.hasPermission(requiredPermission)) {
    // 没有权限,跳转到无权限页面
    next('/403')
  } else {
    next()
  }
})
```

## 权限列表示例

根据后端返回的数据,权限格式如下:

```typescript
const permissions = [
  'token.mint.create',      // 代币铸造创建权限
  'token.burn.create',      // 代币销毁创建权限
  'token.manage',           // 代币管理权限
  'token.create',           // 代币创建权限
  'token.view',             // 代币查看权限
  'token.update',           // 代币更新权限
  'token.contract.create',  // 代币合约创建权限
  'token.issuance.create',  // 代币发行创建权限
]
```

## 完整示例页面

```vue
<template>
  <div class="token-management">
    <h1>代币管理</h1>

    <!-- 基础操作按钮 -->
    <div class="actions">
      <button v-perms="'token.view'" @click="viewTokens">
        查看代币
      </button>

      <button v-perms="'token.create'" @click="createToken">
        创建代币
      </button>

      <button v-perms="'token.update'" @click="updateToken">
        更新代币
      </button>
    </div>

    <!-- 高级操作(需要多个权限) -->
    <div class="advanced-actions" v-perms="['token.manage', 'token.contract.create']">
      <h2>高级操作</h2>

      <button v-perms="'token.mint.create'" @click="mintToken">
        铸造代币
      </button>

      <button v-perms="'token.burn.create'" @click="burnToken">
        销毁代币
      </button>

      <!-- 需要同时拥有两个权限 -->
      <button v-perms="{
        perms: ['token.contract.create', 'token.issuance.create'],
        requireAll: true
      }" @click="issueContract">
        发行合约
      </button>
    </div>

    <!-- 管理员专属区域 -->
    <div v-perms="'token.manage'" class="admin-section">
      <h2>管理员功能</h2>
      <p>只有管理员可以看到此区域</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { hasPermission } from '@/directives/permission'
import { usePermissionStore } from '@/store/permission'

const permissionStore = usePermissionStore()

function viewTokens() {
  console.log('查看代币列表')
}

function createToken() {
  if (!hasPermission('token.create')) {
    alert('您没有创建权限')
    return
  }
  console.log('创建新代币')
}

function updateToken() {
  console.log('更新代币信息')
}

function mintToken() {
  console.log('铸造代币')
}

function burnToken() {
  if (hasPermission(['token.burn.create', 'token.manage'], true)) {
    console.log('执行销毁操作')
  } else {
    alert('权限不足')
  }
}

function issueContract() {
  console.log('发行合约')
}

// 获取当前用户的所有权限
console.log('用户权限:', permissionStore.permissions)
</script>
```

## API 参考

### Store API

```typescript
import { usePermissionStore } from '@/store/permission'

const permissionStore = usePermissionStore()

// 属性
permissionStore.permissions  // 获取所有权限(只读)
permissionStore.roles        // 获取所有角色(只读)

// 方法
permissionStore.setPermissions(perms: string[])           // 设置权限
permissionStore.setRoles(roles: string[])                 // 设置角色
permissionStore.clearPermissions()                        // 清除所有权限和角色
permissionStore.hasPermission(perm, requireAll?)          // 检查权限
permissionStore.hasRole(role, requireAll?)                // 检查角色
```

### 工具函数 API

```typescript
import { hasPermission, hasRole } from '@/directives/permission'

hasPermission(perm: string | string[], requireAll?: boolean): boolean
hasRole(role: string | string[], requireAll?: boolean): boolean
```

## 注意事项

1. **自动存储**: 登录成功后权限会自动存储,无需手动调用
2. **自动清除**: 登出时权限会自动清除
3. **元素移除**: 使用 `v-perms` 指令时,没有权限的元素会被完全移除(不是隐藏)
4. **权限更新**: 权限变化时会自动更新页面元素的显示状态
5. **性能优化**: 建议在需要频繁检查权限的场景使用 computed 缓存结果

## 调试

在浏览器控制台中查看当前用户权限:

```javascript
// 打开控制台,输入:
import { usePermissionStore } from '@/store/permission'
const store = usePermissionStore()
console.log(store.permissions)
```

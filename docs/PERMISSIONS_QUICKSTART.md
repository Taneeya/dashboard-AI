# 权限管理 - 快速开始

## ✅ 已完成的功能

1. ✅ 安装 Pinia 状态管理库
2. ✅ 创建权限管理 Store ([src/store/permission.ts](src/store/permission.ts))
3. ✅ 修改登录 API,自动获取并存储用户权限
4. ✅ 创建 `v-perms` 自定义指令
5. ✅ 在 main.ts 中注册 Pinia 和自定义指令
6. ✅ 提供工具函数用于在 JS 中判断权限

## 🚀 立即使用

### 方式 1: 在模板中使用 `v-perms` 指令

```vue
<template>
  <!-- 单个权限 -->
  <button v-perms="'token.create'">创建代币</button>

  <!-- 多个权限(有其中一个即可) -->
  <button v-perms="['token.create', 'token.update']">操作</button>

  <!-- 多个权限(需要全部) -->
  <button v-perms="{ perms: ['token.create', 'token.manage'], requireAll: true }">
    高级操作
  </button>
</template>
```

### 方式 2: 在 JS/TS 中使用

```typescript
import { hasPermission } from '@/directives/permission'

// 单个权限
if (hasPermission('token.create')) {
  // 有权限的逻辑
}

// 多个权限(OR - 有其中一个)
if (hasPermission(['token.create', 'token.update'])) {
  // 逻辑
}

// 多个权限(AND - 需要全部)
if (hasPermission(['token.create', 'token.manage'], true)) {
  // 逻辑
}
```

### 方式 3: 在组件中使用 Store

```vue
<script setup lang="ts">
import { usePermissionStore } from '@/store/permission'

const permissionStore = usePermissionStore()

// 获取所有权限
console.log(permissionStore.permissions)

// 检查权限
const canCreate = permissionStore.hasPermission('token.create')
</script>
```

## 📋 权限示例

后端返回的权限格式:

```json
{
  "permissions": [
    "token.mint.create",      // 代币铸造创建权限
    "token.burn.create",      // 代币销毁创建权限
    "token.manage",           // 代币管理权限
    "token.create",           // 代币创建权限
    "token.view",             // 代币查看权限
    "token.update",           // 代币更新权限
    "token.contract.create",  // 代币合约创建权限
    "token.issuance.create"   // 代币发行创建权限
  ]
}
```

## 🔍 查看示例

查看完整示例代码:
- [PermissionExample.vue](src/components/PermissionExample.vue) - 完整的示例组件

查看详细文档:
- [PERMISSIONS.md](PERMISSIONS.md) - 完整的使用文档和 API 参考

## 🎯 工作原理

1. **登录时自动存储**: 用户登录成功后,系统会自动从 `data.user.permissions` 获取权限并存储到 store
2. **2FA 验证后存储**: 完成 2FA 验证后也会自动存储权限
3. **登出时自动清除**: 用户登出时会自动清除所有权限
4. **实时更新**: 权限变化时,页面元素会自动更新显示状态

## 📦 相关文件

- [src/store/index.ts](src/store/index.ts) - Pinia 入口
- [src/store/permission.ts](src/store/permission.ts) - 权限管理 Store
- [src/directives/permission.ts](src/directives/permission.ts) - v-perms 指令和工具函数
- [src/services/auth/api.ts](src/services/auth/api.ts) - 登录 API(已集成权限存储)
- [src/main.ts](src/main.ts) - 应用入口(已注册 Pinia 和指令)

## 💡 提示

- 没有权限的元素会被**完全移除**(不是隐藏),提高安全性
- 支持单个权限和多个权限(OR/AND 逻辑)
- 同时支持模板指令和 JS 函数两种方式
- 权限检查性能优化,适合频繁使用

现在你可以在任何 Vue 组件中使用 `v-perms` 指令来控制页面元素的显示了! 🎉

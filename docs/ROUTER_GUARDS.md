# 路由守卫逻辑说明

本文档详细说明路由守卫的执行流程和权限检查机制。

---

## 🔒 守卫执行流程

路由守卫按以下顺序检查，**任何一步返回重定向就会中断后续检查**：

### 1️⃣ 认证白名单检查（最高优先级）

```typescript
// 认证白名单路径（这些页面不需要任何权限检查，任何人都可以访问）
const authWhitelist = ['/login', '/change-password', '/bind-2fa', '/verify-2fa', '/update-password']

// 如果是白名单页面，直接放行
if (authWhitelist.includes(to.path)) {
  return true
}
```

**白名单页面**：
- ✅ `/login` - 登录页
- ✅ `/change-password` - 修改密码（首次登录）
- ✅ `/bind-2fa` - 绑定2FA
- ✅ `/verify-2fa` - 验证2FA
- ✅ `/update-password` - 修改密码（已登录）

**特点**：
- 无需认证
- 无需权限检查
- 任何人都可以访问
- **不会被任何守卫拦截**

---

### 2️⃣ 未认证页面检查

```typescript
if (!isPublic && !isAuthed) {
  return { path: '/login', query: { redirect: to.fullPath } }
}

if (!isAuthed) return true
```

**逻辑**：
- 如果访问的是非公开页面 且 用户未认证 → 重定向到登录页
- 如果用户未认证 → 放行（访问的是公开页面）

---

### 3️⃣ 认证流程强制检查

```typescript
const hasChangedPassword = sessionStorage.getItem('auth:hasChangedPassword') === 'true'
const twoFaBound = sessionStorage.getItem('auth:2faBound') === 'true'
const twoFaVerified = sessionStorage.getItem('auth:2faVerified') === 'true'

// 1. 必须先修改密码
if (!hasChangedPassword && to.path !== '/change-password') {
  return { path: '/change-password', query: { redirect: to.fullPath } }
}

// 2. 修改密码后必须绑定2FA
if (hasChangedPassword && !twoFaBound && to.path !== '/bind-2fa') {
  return { path: '/bind-2fa', query: { redirect: to.fullPath } }
}

// 3. 绑定2FA后必须验证2FA
if (hasChangedPassword && twoFaBound && !twoFaVerified && to.path !== '/verify-2fa') {
  return { path: '/verify-2fa', query: { redirect: to.fullPath } }
}
```

**认证流程顺序**：
1. 首次登录 → 修改密码
2. 修改密码后 → 绑定2FA
3. 绑定2FA后 → 验证2FA
4. 完成所有步骤 → 可以访问业务页面

**注意**：只有用户已认证但未完成某个步骤时，才会强制重定向到对应页面。

---

### 4️⃣ 权限检查（业务页面）

```typescript
// 只对已完成所有认证流程的业务页面进行权限检查
// 排除：1. 认证流程页面  2. 公共页面
if (twoFaVerified && !authPaths.includes(to.path)) {
  const requiredPermissions = getRoutePermissions(to.path)

  // 如果路由需要权限
  if (requiredPermissions.length > 0) {
    const { usePermissionStore } = await import('../store/permission')
    const permissionStore = usePermissionStore()

    // 检查用户是否有任一所需权限
    const hasPermission = requiredPermissions.some(perm =>
      permissionStore.hasPermission(perm)
    )

    if (!hasPermission) {
      // 无权限，重定向到第一个有权限的页面
      const firstAvailableRoute = findFirstAvailableRoute(permissionStore.permissions)
      if (firstAvailableRoute) {
        return { path: firstAvailableRoute, replace: true }
      }
      // 如果没有任何可访问的路由，跳转到无权限页面
      return { path: '/account', replace: true }
    }
  }
}
```

**触发条件**：
- ✅ 用户已完成2FA验证（`twoFaVerified === true`）
- ✅ 访问的不是认证流程页面
- ✅ 路由配置了权限要求

**权限检查逻辑**：
1. 从 `ROUTE_PERMISSIONS` 获取路由所需权限
2. 检查用户是否有任一所需权限
3. 有权限 → 放行
4. 无权限 → 重定向到第一个有权限的页面

---

## 📊 流程图

```
访问路由
    ↓
【1】是否是白名单页面？
    ├─ 是 → ✅ 直接放行（不做任何检查）
    └─ 否 → 继续
         ↓
    【2】用户是否已认证？
         ├─ 否 → 🔒 重定向到 /login
         └─ 是 → 继续
              ↓
         【3】是否完成认证流程？
              ├─ 未修改密码 → 🔒 重定向到 /change-password
              ├─ 未绑定2FA → 🔒 重定向到 /bind-2fa
              ├─ 未验证2FA → 🔒 重定向到 /verify-2fa
              └─ 已完成 → 继续
                   ↓
              【4】是否需要权限检查？
                   ├─ 是认证流程页面 → ✅ 放行
                   ├─ 路由无权限要求 → ✅ 放行
                   └─ 路由需要权限 → 检查用户权限
                        ├─ 有权限 → ✅ 放行
                        └─ 无权限 → 🔒 重定向到有权限的页面
```

---

## 🎯 不同场景的行为

### 场景 1: 未登录用户访问业务页面

```
访问 /token-list
    ↓
不是白名单 → 未认证 → 重定向到 /login?redirect=/token-list
```

### 场景 2: 已登录但未完成2FA的用户访问业务页面

```
访问 /token-list
    ↓
不是白名单 → 已认证 → 未验证2FA → 重定向到 /verify-2fa?redirect=/token-list
```

### 场景 3: 已完成认证但无权限的用户访问页面

```
访问 /token-list (需要 token.view 权限)
    ↓
不是白名单 → 已认证 → 已完成2FA → 检查权限 → 无权限 → 重定向到 /account
```

### 场景 4: 任何用户访问 /login

```
访问 /login
    ↓
是白名单 → ✅ 直接放行（不管是否已登录）
```

### 场景 5: 已登录用户访问 /change-password

```
访问 /change-password
    ↓
是白名单 → ✅ 直接放行
```

### 场景 6: 有权限用户访问业务页面

```
访问 /token-list (需要 token.view 权限)
    ↓
不是白名单 → 已认证 → 已完成2FA → 检查权限 → 有权限 → ✅ 放行
```

---

## 🔑 白名单页面的特殊性

白名单页面的处理在**最开始**，具有**最高优先级**：

| 页面 | 未登录 | 已登录但未完成2FA | 已完成2FA | 无权限 |
|------|--------|------------------|-----------|--------|
| `/login` | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 |
| `/change-password` | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 |
| `/bind-2fa` | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 |
| `/verify-2fa` | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 |
| `/update-password` | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 | ✅ 可访问 |

**为什么这样设计**：
1. **登录页**：未登录用户需要访问
2. **认证流程页**：用户在认证过程中需要访问
3. **修改密码页**：已登录用户修改密码时需要访问
4. **避免循环重定向**：如果白名单页面也需要权限检查，可能导致重定向死循环

---

## 📝 权限配置

权限配置在 [src/config/permissions.ts](src/config/permissions.ts)：

```typescript
export const ROUTE_PERMISSIONS: Record<string, PermissionCode[]> = {
  '/account': [USER_PERMISSIONS.MANAGE],      // 账号管理
  '/multisig': [USER_PERMISSIONS.MANAGE],     // 多签管理
  '/token-list': [TOKEN_PERMISSIONS.VIEW],    // 代币管理
  '/asset': [ASSET_PERMISSIONS.MANAGE],       // 资产管理
  '/approval': [APPROVAL_PERMISSIONS.VIEW],   // 审核管理
}
```

**说明**：
- 只有配置了权限的路由才会进行权限检查
- 未配置权限的路由默认允许访问（完成认证后）
- 子路由（如 `/token-list/:id`）会继承父路由的权限

---

## 🛠️ 调试技巧

### 查看当前认证状态

```javascript
// 浏览器控制台
console.log('Token:', sessionStorage.getItem('auth:token'))
console.log('Temp Token:', sessionStorage.getItem('auth:tempToken'))
console.log('已修改密码:', sessionStorage.getItem('auth:hasChangedPassword'))
console.log('已绑定2FA:', sessionStorage.getItem('auth:2faBound'))
console.log('已验证2FA:', sessionStorage.getItem('auth:2faVerified'))
```

### 查看当前权限

```javascript
import { usePermissionStore } from '@/store/permission'

const permissionStore = usePermissionStore()
console.log('权限列表:', permissionStore.permissions)
console.log('角色列表:', permissionStore.roles)
```

### 测试路由守卫

```javascript
// 手动触发路由跳转，观察守卫行为
router.push('/token-list')
```

---

## ⚠️ 注意事项

1. **白名单页面优先级最高**
   - 白名单页面不受任何守卫限制
   - 包括认证检查和权限检查

2. **认证流程必须按顺序完成**
   - 修改密码 → 绑定2FA → 验证2FA
   - 跳过任何一步都会被重定向

3. **权限检查仅对业务页面生效**
   - 白名单页面不检查
   - 认证流程页面不检查
   - 只有完成2FA验证后才开始检查业务页面权限

4. **无权限时的降级策略**
   - 优先重定向到用户有权限的第一个页面
   - 如果用户没有任何业务页面权限，重定向到 `/account`

---

## 📚 相关文档

- **权限配置**: [src/config/permissions.ts](src/config/permissions.ts)
- **权限使用指南**: [PERMISSIONS_USAGE.md](PERMISSIONS_USAGE.md)
- **权限实现总结**: [PERMISSIONS_IMPLEMENTATION.md](PERMISSIONS_IMPLEMENTATION.md)

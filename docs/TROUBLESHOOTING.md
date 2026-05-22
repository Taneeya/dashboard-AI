# 常见问题排查指南

## 🚨 问题：访问 /login 却显示已登录状态

### 症状
- 访问 `http://localhost:5173/login`
- 已经点击了登出
- 但页面仍然显示 DashboardLayout（顶部导航栏、侧边栏）
- 而不是登录页面

### 原因
登出时虽然清除了 token，但可能有以下数据残留：
1. **sessionStorage 中的认证状态标志** (`auth:hasChangedPassword`, `auth:2faBound`, `auth:2faVerified`)
2. **localStorage 中的权限数据** (`auth:permissions`, `auth:roles`)
3. **浏览器缓存**

---

## 🔧 解决方案

### 方案 1: 使用浏览器控制台（最快）

1. 按 `F12` 打开开发者工具
2. 切换到 `Console` 标签
3. 粘贴并执行以下命令：

```javascript
// 清除所有认证数据
sessionStorage.clear()
localStorage.removeItem('auth:permissions')
localStorage.removeItem('auth:roles')

// 刷新页面
location.reload()
```

### 方案 2: 使用调试工具页面

1. 访问调试工具页面（需要先在路由中添加）：

```typescript
// src/router/index.ts
{
  path: '/debug-storage',
  component: () => import('../components/DebugStorage.vue'),
  meta: { public: true }
}
```

2. 访问 `http://localhost:5173/debug-storage`
3. 点击「清除所有认证数据」按钮
4. 点击「刷新页面」按钮

### 方案 3: 手动检查和清除

1. 按 `F12` 打开开发者工具
2. 切换到 `Application` (Chrome/Edge) 或 `Storage` (Firefox) 标签
3. 展开 `Session Storage` → 选择当前域名
4. 删除所有 `auth:` 开头的键
5. 展开 `Local Storage` → 选择当前域名
6. 删除 `auth:permissions` 和 `auth:roles`
7. 刷新页面

---

## 🔍 检查是否有残留数据

在浏览器控制台执行：

```javascript
console.log('=== sessionStorage ===')
Object.keys(sessionStorage).forEach(key => {
  if (key.startsWith('auth:')) {
    console.log(key, '=', sessionStorage.getItem(key))
  }
})

console.log('\n=== localStorage ===')
Object.keys(localStorage).forEach(key => {
  if (key.startsWith('auth:')) {
    console.log(key, '=', localStorage.getItem(key))
  }
})
```

**正常的登出状态应该是**：
- 没有任何 `auth:` 开头的键
- 或者所有值都是 `null` / `false` / 空字符串

---

## 📋 登出流程检查清单

登出时应该清除以下数据：

### sessionStorage
- ✅ `auth:token` - 访问令牌
- ✅ `auth:tempToken` - 临时令牌
- ✅ `auth:refreshToken` - 刷新令牌
- ✅ `auth:email` - 用户邮箱
- ✅ `auth:hasChangedPassword` - 是否已修改密码
- ✅ `auth:2faBound` - 是否已绑定2FA
- ✅ `auth:2faVerified` - 是否已验证2FA
- ✅ `auth:2faSecret` - 2FA密钥

### localStorage
- ✅ `auth:permissions` - 用户权限列表
- ✅ `auth:roles` - 用户角色列表

---

## 🐛 其他常见问题

### 问题 1: 刷新页面后自动登录

**原因**: localStorage 中有权限数据残留

**解决**:
```javascript
localStorage.removeItem('auth:permissions')
localStorage.removeItem('auth:roles')
location.reload()
```

### 问题 2: 登出后重定向失败

**原因**: `logout()` 函数中的 `window.location.href = '/login'` 可能被缓存

**解决**:
```javascript
// 使用 router.push 或强制刷新
window.location.href = '/login?t=' + Date.now()
```

### 问题 3: 页面显示混乱（部分登录、部分未登录）

**原因**:
- 可能是 sessionStorage 和 localStorage 数据不一致
- 可能是 Pinia Store 和存储数据不同步

**解决**:
1. 清除所有数据
2. 刷新页面
3. 重新登录

---

## 🛠️ 开发调试技巧

### 1. 监控存储变化

```javascript
// 监听 sessionStorage 变化（需要自定义实现）
const originalSetItem = sessionStorage.setItem
sessionStorage.setItem = function(key, value) {
  console.log('sessionStorage.setItem:', key, value)
  originalSetItem.apply(this, arguments)
}

const originalRemoveItem = sessionStorage.removeItem
sessionStorage.removeItem = function(key) {
  console.log('sessionStorage.removeItem:', key)
  originalRemoveItem.apply(this, arguments)
}
```

### 2. 检查路由守卫执行

在 `src/router/index.ts` 中添加日志：

```typescript
router.beforeEach(async (to, from) => {
  console.log(`[Router Guard] ${from.path} → ${to.path}`)
  console.log('[Router Guard] isAuthed:', isAuthed)
  console.log('[Router Guard] twoFaVerified:', twoFaVerified)
  // ... 其他检查
})
```

### 3. 快速清除函数

在全局添加清除函数：

```javascript
// 在 main.ts 或浏览器控制台
window.clearAuth = () => {
  sessionStorage.clear()
  localStorage.removeItem('auth:permissions')
  localStorage.removeItem('auth:roles')
  location.reload()
}

// 使用
clearAuth()
```

---

## 📞 还是无法解决？

如果以上方法都无法解决问题，请提供以下信息：

1. **浏览器版本和类型**
2. **控制台错误信息**（如果有）
3. **sessionStorage 和 localStorage 的内容**
4. **是否有浏览器扩展可能干扰**（如 Redux DevTools, Vue DevTools）
5. **重现步骤**

执行以下命令获取完整状态：

```javascript
console.log('=== 完整状态信息 ===')
console.log('当前路由:', location.pathname)
console.log('sessionStorage:', Object.fromEntries(
  Object.keys(sessionStorage).map(k => [k, sessionStorage.getItem(k)])
))
console.log('localStorage (auth):', Object.fromEntries(
  Object.keys(localStorage)
    .filter(k => k.startsWith('auth:'))
    .map(k => [k, localStorage.getItem(k)])
))
```

---

## 🎯 预防措施

### 1. 确保登出函数正确实现

```typescript
// src/services/auth/api.ts
export async function logout() {
  try {
    await api.auth.logoutCreate()
  } catch {
    // 即使接口调用失败，也清除本地数据
  } finally {
    // 清除 sessionStorage
    clearAuthSession()

    // 清除权限 Store（也会清除 localStorage）
    const { usePermissionStore } = await import('../../store/permission')
    const permissionStore = usePermissionStore()
    permissionStore.clearPermissions()

    // 跳转到登录页
    window.location.href = '/login'
  }
}
```

### 2. 定期清理开发环境

开发时定期执行：
```javascript
sessionStorage.clear()
localStorage.clear()
location.reload()
```

### 3. 使用隐身模式测试

- 隐身模式不会保留任何缓存和存储
- 适合测试登录登出流程

---

## ✅ 快速检查清单

- [ ] sessionStorage 是否已清空？
- [ ] localStorage 中的 `auth:permissions` 和 `auth:roles` 是否已删除？
- [ ] 是否刷新了页面？
- [ ] 是否清除了浏览器缓存？
- [ ] 是否在隐身模式下测试过？
- [ ] 控制台是否有错误信息？

如果全部打勾，问题应该已解决！✨

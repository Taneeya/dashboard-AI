# 权限数据存储机制

## 📦 存储位置

权限数据同时存储在两个地方：

### 1. Pinia Store（内存）
- **用途**: 运行时权限检查
- **位置**: `usePermissionStore`
- **生命周期**: 应用运行期间

### 2. localStorage（持久化）
- **用途**: 页面刷新后恢复权限
- **键名**:
  - `auth:permissions` - 权限列表
  - `auth:roles` - 角色列表
- **生命周期**: 永久保存，直到用户登出或清除浏览器缓存

---

## 🔄 数据流

### 登录/2FA验证成功时

```
后端返回 user.permissions
         ↓
调用 setPermissions(permissions)
         ↓
更新 Pinia Store (内存)
         ↓
保存到 localStorage (持久化)
```

### 页面刷新时

```
应用启动
    ↓
Pinia Store 初始化
    ↓
从 localStorage 读取权限
    ↓
恢复到 Pinia Store
    ↓
权限立即可用
```

### 登出时

```
调用 clearPermissions()
         ↓
清空 Pinia Store
         ↓
清除 localStorage
```

---

## 💻 代码实现

### 存储键名

```typescript
const STORAGE_KEYS = {
  permissions: 'auth:permissions',  // 权限列表
  roles: 'auth:roles',              // 角色列表
}
```

### 保存权限

```typescript
// 设置权限时自动保存到 localStorage
function setPermissions(perms: string[]) {
  permissions.value = perms || []
  // 同步到 localStorage
  savePermissionsToStorage(permissions.value)
}
```

### 读取权限

```typescript
// Store 初始化时自动从 localStorage 恢复
const permissions = ref<string[]>(loadPermissionsFromStorage())
```

### 清除权限

```typescript
// 登出时清除所有权限数据
function clearPermissions() {
  permissions.value = []
  roles.value = []
  // 清除 localStorage
  clearStoragePermissions()
}
```

---

## 🔍 查看存储的权限

### 在浏览器控制台查看

```javascript
// 查看权限列表
console.log(JSON.parse(localStorage.getItem('auth:permissions')))

// 查看角色列表
console.log(JSON.parse(localStorage.getItem('auth:roles')))
```

### 使用浏览器开发者工具

1. 打开开发者工具（F12）
2. 切换到 `Application` 或 `存储` 标签
3. 展开 `Local Storage` → 选择当前域名
4. 查找以下键：
   - `auth:permissions`
   - `auth:roles`

---

## ✅ 优势

### 1. 自动恢复
- 页面刷新后权限立即可用
- 无需重新调用 API 获取权限

### 2. 性能优化
- 权限检查直接从内存读取
- 不需要频繁读取 localStorage

### 3. 数据一致性
- 内存和持久化数据自动同步
- setPermissions 和 clearPermissions 自动更新两处数据

### 4. 容错处理
- localStorage 读取失败时返回空数组
- 不影响应用正常运行

---

## 🔒 安全考虑

### localStorage vs sessionStorage

当前实现使用 **localStorage**（持久化存储），而不是 sessionStorage（会话存储）：

| 特性 | localStorage | sessionStorage |
|------|-------------|----------------|
| 生命周期 | 永久保存，直到手动清除 | 标签页关闭后清除 |
| 跨标签页 | 同域名下所有标签页共享 | 每个标签页独立 |
| 适用场景 | 长期保存的数据 | 临时会话数据 |

**为什么使用 localStorage**：
1. 用户刷新页面后权限仍然有效
2. 避免用户频繁重新登录
3. 与 token 使用 sessionStorage 不同，权限数据不那么敏感

**安全措施**：
- 权限数据只用于前端显示控制
- 真正的权限验证由后端进行
- token 仍然使用 sessionStorage（标签页关闭后失效）

---

## 🛠️ 调试

### 手动清除权限

```javascript
// 在浏览器控制台执行
localStorage.removeItem('auth:permissions')
localStorage.removeItem('auth:roles')
```

### 手动设置权限（测试用）

```javascript
// 设置测试权限
localStorage.setItem('auth:permissions', JSON.stringify([
  'token.view',
  'token.create',
  'token.update'
]))

// 刷新页面生效
location.reload()
```

### 查看当前权限

```javascript
// 在 Vue 组件中
import { usePermissionStore } from '@/store/permission'

const permissionStore = usePermissionStore()
console.log('当前权限:', permissionStore.permissions)
console.log('当前角色:', permissionStore.roles)
```

---

## 📝 数据格式

### permissions 格式

```json
[
  "user.manage",
  "token.view",
  "token.create",
  "token.update",
  "token.manage",
  "token.mint.create",
  "token.burn.create",
  "approval.view",
  "approval.approve"
]
```

### roles 格式

```json
[
  "SUPER_ADMIN"
]
```

或

```json
[
  "TOKEN_MANAGER",
  "ASSET_MANAGER"
]
```

---

## 🔄 迁移说明

如果您之前没有权限持久化，现在升级后：

1. **首次登录后**：权限自动保存到 localStorage
2. **后续刷新**：权限自动从 localStorage 恢复
3. **登出后**：localStorage 自动清除

**无需任何手动操作，升级完全透明！**

---

## 💡 常见问题

### Q: 为什么刷新页面后权限还在？
A: 权限保存在 localStorage 中，页面刷新后会自动恢复。

### Q: 如何完全清除权限？
A: 调用 `clearPermissions()` 或用户登出时会自动清除。

### Q: localStorage 满了怎么办？
A: 权限数据很小（通常小于 1KB），不会占用太多空间。如果 localStorage 真的满了，会降级使用内存存储。

### Q: 多个标签页的权限会同步吗？
A: 是的，因为使用 localStorage，同域名下所有标签页共享权限数据。

### Q: 权限数据安全吗？
A: 权限数据只用于控制前端显示，真正的权限验证由后端进行。即使用户修改 localStorage 中的权限，也无法绕过后端验证。

---

## 🎯 最佳实践

1. **不要手动操作 localStorage**
   - 始终通过 `setPermissions()` 和 `clearPermissions()` 操作
   - 保证内存和持久化数据一致

2. **定期清理过期数据**
   - 登出时自动清除
   - 可以设置定时任务清理过期 token 和权限

3. **错误处理**
   - localStorage 操作已包含 try-catch
   - 失败时不影响应用运行

4. **测试不同场景**
   - 正常登录 → 刷新 → 权限保留
   - 登出 → 权限清除
   - 清除浏览器缓存 → 需要重新登录

---

## 📚 相关文件

- **权限 Store**: [src/store/permission.ts](src/store/permission.ts)
- **登录 API**: [src/services/auth/api.ts](src/services/auth/api.ts)
- **权限配置**: [src/config/permissions.ts](src/config/permissions.ts)

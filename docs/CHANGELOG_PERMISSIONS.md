# 权限系统更新日志

## [2026-03-17] 添加 localStorage 持久化存储

### ✨ 新增功能

#### 权限数据持久化
- ✅ 权限数据现在同时保存在 **内存（Pinia Store）** 和 **localStorage** 中
- ✅ 页面刷新后权限自动恢复，无需重新获取
- ✅ 登出时自动清除 localStorage 中的权限数据

### 📦 存储位置

| 数据类型 | localStorage 键名 | 说明 |
|---------|------------------|------|
| 权限列表 | `auth:permissions` | 用户的所有权限编码 |
| 角色列表 | `auth:roles` | 用户的所有角色编码 |

### 🔄 数据流

#### 设置权限时
```
setPermissions(permissions)
    ↓
更新 Pinia Store (内存)
    ↓
保存到 localStorage (持久化)
```

#### 页面刷新时
```
应用启动
    ↓
Pinia Store 初始化
    ↓
从 localStorage 读取权限
    ↓
权限立即可用
```

#### 登出时
```
clearPermissions()
    ↓
清空 Pinia Store
    ↓
清除 localStorage
```

### 📝 修改的文件

#### 1. `src/store/permission.ts`

**新增函数**:
- `loadPermissionsFromStorage()` - 从 localStorage 读取权限
- `loadRolesFromStorage()` - 从 localStorage 读取角色
- `savePermissionsToStorage(perms)` - 保存权限到 localStorage
- `saveRolesToStorage(roles)` - 保存角色到 localStorage
- `clearStoragePermissions()` - 清除 localStorage 中的权限

**修改内容**:
- `permissions` 初始化时从 localStorage 恢复
- `roles` 初始化时从 localStorage 恢复
- `setPermissions()` 同步保存到 localStorage
- `setRoles()` 同步保存到 localStorage
- `clearPermissions()` 清除 localStorage

### ✅ 优势

1. **自动恢复**: 页面刷新后权限立即可用
2. **性能优化**: 减少不必要的 API 调用
3. **用户体验**: 避免刷新后需要重新登录
4. **数据一致性**: 内存和持久化数据自动同步

### 🔒 安全考虑

- 权限数据只用于前端显示控制（按钮、菜单、路由）
- 真正的权限验证由后端 API 进行
- 即使用户修改 localStorage，也无法绕过后端验证
- token 仍然使用 sessionStorage（标签页关闭后失效）

### 📚 相关文档

- **详细说明**: [PERMISSIONS_STORAGE.md](PERMISSIONS_STORAGE.md)
- **使用指南**: [PERMISSIONS_USAGE.md](PERMISSIONS_USAGE.md)
- **快速开始**: [PERMISSIONS_QUICKSTART.md](PERMISSIONS_QUICKSTART.md)

### 🧪 测试场景

以下场景已验证：

1. ✅ 登录成功 → 权限保存到 localStorage
2. ✅ 页面刷新 → 权限自动恢复
3. ✅ 登出 → localStorage 清除
4. ✅ localStorage 读取失败 → 降级为空数组，不影响应用
5. ✅ 2FA 验证后 → 权限正常保存

### 💡 使用方式

**开发者无需任何改动！**

现有代码完全兼容，权限的读取和设置方式不变：

```typescript
import { usePermissionStore } from '@/store/permission'

const permissionStore = usePermissionStore()

// 设置权限（自动保存到 localStorage）
permissionStore.setPermissions(['token.create', 'token.view'])

// 检查权限（自动从内存读取）
permissionStore.hasPermission('token.create')

// 清除权限（自动清除 localStorage）
permissionStore.clearPermissions()
```

### 🔍 调试

#### 查看 localStorage 中的权限

**浏览器控制台**:
```javascript
// 查看权限
console.log(JSON.parse(localStorage.getItem('auth:permissions')))

// 查看角色
console.log(JSON.parse(localStorage.getItem('auth:roles')))
```

**浏览器开发者工具**:
1. F12 打开开发者工具
2. Application / 存储 标签
3. Local Storage → 选择域名
4. 查找 `auth:permissions` 和 `auth:roles`

#### 手动清除权限（测试用）

```javascript
localStorage.removeItem('auth:permissions')
localStorage.removeItem('auth:roles')
location.reload()
```

### 📈 性能影响

- **内存占用**: +1KB（权限数据很小）
- **localStorage 操作**: 仅在设置/清除权限时触发（不频繁）
- **读取性能**: 无影响（仍从内存读取）
- **整体影响**: 可忽略不计

### 🚀 后续优化（可选）

1. **添加过期时间**: 权限数据可以设置过期时间（如 24 小时）
2. **加密存储**: 可以对权限数据进行简单加密（虽然不是必须）
3. **版本控制**: 可以添加版本号，方便后续迁移
4. **跨标签页同步**: 监听 storage 事件，实现多标签页权限同步

这些优化可以根据实际需求逐步添加。

---

## [2026-03-17] 初始权限系统实现

### ✨ 功能

- ✅ 权限配置中心
- ✅ 路由权限守卫
- ✅ 菜单权限过滤
- ✅ 按钮权限控制（v-perms 指令）
- ✅ JS/TS 权限检查（hasPermission 函数）

详细内容请查看 [PERMISSIONS_IMPLEMENTATION.md](PERMISSIONS_IMPLEMENTATION.md)

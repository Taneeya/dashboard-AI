# 调试命令集合

请在浏览器控制台（F12 → Console）执行以下命令进行排查。

---

## 🔍 检查当前路由状态

```javascript
// 获取 Vue 应用实例（需要 Vue DevTools）
const app = document.querySelector('#app').__vueParentComponent

// 或者直接检查
console.log('=== 当前路由信息 ===')
console.log('URL:', location.href)
console.log('Pathname:', location.pathname)

// 如果安装了 Vue DevTools，可以在 Console 中使用 $route
console.log('Route path:', $route?.path)
console.log('Route meta:', $route?.meta)
console.log('Route name:', $route?.name)
```

---

## 🎯 关键检查点

### 1. 检查路由 meta 信息

```javascript
// 在 Console 中输入（需要 Vue DevTools）
$route.meta
```

**期望结果**（访问 /login 时）：
```javascript
{
  public: true,
  layout: 'auth'
}
```

**如果不是这个结果**，说明路由配置有问题或路由没有正确匹配。

### 2. 检查当前使用的布局组件

```javascript
// 检查 DOM 结构
console.log('Body HTML:', document.body.innerHTML.substring(0, 500))

// 查找特定的布局标识
console.log('是否有 DashboardLayout:', document.querySelector('header')?.textContent.includes('资管平台'))
console.log('是否有 AuthLayout:', document.querySelector('.auth-layout'))
```

### 3. 强制刷新（清除所有缓存）

```javascript
// 方法 1: 硬刷新
location.reload(true)

// 方法 2: 清除所有缓存并刷新
if ('caches' in window) {
  caches.keys().then(names => {
    names.forEach(name => caches.delete(name))
  }).then(() => location.reload(true))
}

// 方法 3: 使用时间戳强制刷新
location.href = '/login?_=' + Date.now()
```

---

## 🐛 可能的问题和解决方案

### 问题 1: 路由没有正确匹配

**检查**:
```javascript
console.log('当前路径:', location.pathname)
console.log('是否精确为 /login:', location.pathname === '/login')
```

**解决**:
```javascript
// 强制导航到 /login
history.pushState({}, '', '/login')
location.reload()
```

### 问题 2: Vue Router 缓存问题

**解决**: 完全刷新浏览器
- Windows/Linux: `Ctrl + Shift + R` 或 `Ctrl + F5`
- Mac: `Cmd + Shift + R`

### 问题 3: 浏览器扩展干扰

**检查**: 在隐身模式下打开
- Chrome/Edge: `Ctrl + Shift + N`
- Firefox: `Ctrl + Shift + P`

---

## 🔧 完整诊断脚本

将以下代码复制到控制台执行，获取完整状态信息：

```javascript
console.log('=== 完整诊断信息 ===')
console.log('\n【URL 信息】')
console.log('href:', location.href)
console.log('pathname:', location.pathname)
console.log('search:', location.search)
console.log('hash:', location.hash)

console.log('\n【存储信息】')
console.log('sessionStorage keys:', Object.keys(sessionStorage))
console.log('localStorage auth keys:', Object.keys(localStorage).filter(k => k.startsWith('auth:')))

console.log('\n【Token 状态】')
console.log('token:', sessionStorage.getItem('auth:token'))
console.log('tempToken:', sessionStorage.getItem('auth:tempToken'))
console.log('2faVerified:', sessionStorage.getItem('auth:2faVerified'))

console.log('\n【权限状态】')
console.log('permissions:', localStorage.getItem('auth:permissions'))
console.log('roles:', localStorage.getItem('auth:roles'))

console.log('\n【DOM 检查】')
console.log('有 header 元素:', !!document.querySelector('header'))
console.log('有 aside 元素:', !!document.querySelector('aside'))
console.log('body class:', document.body.className)

console.log('\n【路由信息】')
try {
  console.log('$route.path:', $route?.path)
  console.log('$route.meta:', $route?.meta)
  console.log('$route.name:', $route?.name)
} catch (e) {
  console.log('无法访问 $route (需要 Vue DevTools)')
}

console.log('\n=== 诊断完成 ===')
```

---

## 💊 终极解决方案

如果以上都无法解决，尝试以下步骤：

### 1. 完全清除浏览器数据

```javascript
// 1. 清除所有存储
sessionStorage.clear()
localStorage.clear()

// 2. 清除所有 Cookie
document.cookie.split(";").forEach(c => {
  document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/")
})

// 3. 清除缓存并重载
if ('caches' in window) {
  caches.keys().then(names => Promise.all(names.map(name => caches.delete(name))))
}

// 4. 强制重载
setTimeout(() => {
  location.href = '/login?clear=1&t=' + Date.now()
}, 100)
```

### 2. 使用隐身模式

1. 打开浏览器隐身模式
2. 访问 `http://localhost:5173/login`
3. 如果隐身模式正常显示登录页，说明是浏览器缓存问题

### 3. 检查是否有多个 Vue 实例

```javascript
// 检查是否有重复挂载
console.log('App elements:', document.querySelectorAll('#app').length)
```

**应该只有 1 个**。如果有多个，说明 Vue 应用被重复挂载了。

---

## 🎯 快速修复

如果确定是浏览器缓存问题，最快的修复方法：

```javascript
// 在控制台执行
location.href = '/login?_=' + Date.now()
```

或者：

1. 关闭所有该站点的标签页
2. 清除浏览器缓存（设置 → 隐私 → 清除浏览数据）
3. 重新打开 `http://localhost:5173/login`

---

## 📝 报告问题时需要的信息

如果问题仍未解决，请提供以下信息：

1. **浏览器类型和版本**
   ```javascript
   console.log(navigator.userAgent)
   ```

2. **完整诊断信息**（执行上面的完整诊断脚本）

3. **控制台错误**（如果有）

4. **Network 标签**
   - 打开 F12 → Network
   - 刷新页面
   - 查看是否有 404 或其他错误

5. **Vue DevTools 信息**
   - 安装 Vue DevTools 扩展
   - 查看当前路由和组件树

import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { getRoutePermissions } from '../config/permissions'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/account' },
  {
    path: '/login',
    component: () => import('../views/auth/LoginView.vue'),
    meta: { public: true, layout: 'auth' },
  },
  {
    path: '/change-password',
    component: () => import('../views/auth/ChangePasswordView.vue'),
    meta: { layout: 'auth' },
  },
  {
    path: '/bind-2fa',
    component: () => import('../views/auth/Bind2FAView.vue'),
    meta: { layout: 'auth' },
  },
  {
    path: '/verify-2fa',
    component: () => import('../views/auth/Verify2FAView.vue'),
    meta: { layout: 'auth' },
  },
  {
    path: '/update-password',
    component: () => import('../views/auth/UpdatePasswordView.vue'),
    meta: { layout: 'auth' },
  },
  { path: '/account', component: () => import('../views/account/AccountListView.vue') },
  {
    path: '/account/history',
    component: () => import('../views/account/AccountHistoryView.vue'),
  },
  { path: '/multisig', component: () => import('../views/multisig/MultisigView.vue') },
  { path: '/token-list', component: () => import('../views/token/TokenListView.vue') },
  { path: '/token-list/:id', component: () => import('../views/token/TokenDetailView.vue') },
  { path: '/asset', component: () => import('../views/asset/AssetView.vue') },
  { path: '/approval', component: () => import('../views/approval/ApprovalView.vue') },
  { path: '/roleList', component: () => import('../views/permission/RoleListView.vue'), meta: { public: false } },
  { path: '/404', component: () => import('../views/error/NotFoundView.vue'), meta: { public: false } },
  { path: '/403', component: () => import('../views/error/403.vue'), meta: { public: false } },
  { path: '/:pathMatch(.*)*', redirect: '/404' },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { left: 0, top: 0 }
  },
})

router.beforeEach(async (to) => {
  const isPublic = Boolean(to.meta.public)
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('auth:token') : null
  const tempToken = typeof window !== 'undefined' ? sessionStorage.getItem('auth:tempToken') : null
  // 有 token 或 tempToken 都算已认证（tempToken用于2FA验证流程中）
  const isAuthed = Boolean((token && token.length > 0) || (tempToken && tempToken.length > 0))

  // 认证白名单路径（这些页面不需要任何权限检查，任何人都可以访问）
  const authWhitelist = ['/login', '/change-password', '/bind-2fa', '/verify-2fa', '/update-password', '/roleList']


  // 如果是白名单页面，直接放行
  if (authWhitelist.includes(to.path)) {
    return true
  }

  if (!isPublic && !isAuthed) {

    const redirect = to.path !== '/403' ? to.fullPath : undefined
    return { path: '/login', query: { redirect } }
  }

  if (!isAuthed) return true

  const hasChangedPassword = sessionStorage.getItem('auth:hasChangedPassword') === 'true'
  const twoFaBound = sessionStorage.getItem('auth:2faBound') === 'true'
  const twoFaVerified = sessionStorage.getItem('auth:2faVerified') === 'true'

  // 认证流程路径（用于权限检查时排除）
  const authPaths = ['/change-password', '/bind-2fa', '/verify-2fa', '/update-password']

  // Enforce onboarding steps before allowing access to dashboard routes.
  // 1. 必须先修改密码
  if (!hasChangedPassword && to.path !== '/change-password') {
    return { path: '/change-password', query: { redirect: to.fullPath } }
  }
  // // 2. 修改密码后必须绑定2FA
  if (hasChangedPassword && !twoFaBound && to.path !== '/bind-2fa') {
    return { path: '/bind-2fa', query: { redirect: to.fullPath } }
  }
  // 3. 绑定2FA后必须验证2FA
  if (hasChangedPassword && twoFaBound && !twoFaVerified && to.path !== '/verify-2fa') {
    return { path: '/verify-2fa', query: { redirect: to.fullPath } }
  }

  // ========== 权限检查 ==========
  // 只对已完成所有认证流程的业务页面进行权限检查
  // 排除：1. 认证流程页面  2. 公共页面
  if (!authPaths.includes(to.path)) {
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
        // 如果没有任何可访问的路由，跳转到无权限页面（可选）
        return { path: '/403', replace: true }
      }
    }
  }

  return true
})

/**
 * 查找用户第一个有权限访问的路由
 */
function findFirstAvailableRoute(userPermissions: string[]): string | null {
  const routePriority = ['/account', '/multisig', '/token-list', '/asset', '/approval']

  for (const route of routePriority) {
    const requiredPermissions = getRoutePermissions(route)
    if (requiredPermissions.length === 0) {
      return route
    }
    const hasPermission = requiredPermissions.some(perm => userPermissions.includes(perm))
    if (hasPermission) {
      return route
    }
  }

  return null
}

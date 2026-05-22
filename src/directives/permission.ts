import type { Directive, DirectiveBinding } from 'vue'
import { usePermissionStore } from '../store/permission'

/**
 * 权限指令类型定义
 *
 * 指令值可以是:
 * - 单个权限字符串: v-perms="'token.create'"
 * - 权限数组: v-perms="['token.create', 'token.update']"
 * - 配置对象: v-perms="{ perms: ['token.create'], requireAll: true }"
 */
type PermissionValue =
  | string
  | string[]
  | { perms: string | string[]; requireAll?: boolean }

/**
 * 检查是否有权限
 */
function checkPermission(value: PermissionValue): boolean {
  const permissionStore = usePermissionStore()

  if (typeof value === 'string' || Array.isArray(value)) {
    return permissionStore.hasPermission(value, false)
  }

  return permissionStore.hasPermission(value.perms, value.requireAll ?? false)
}

/**
 * 权限指令 v-perms
 *
 * 使用方式:
 *
 * 1. 单个权限(有该权限才显示)
 *    <button v-perms="'token.create'">创建代币</button>
 *
 * 2. 多个权限(有其中一个权限即可显示)
 *    <button v-perms="['token.create', 'token.update']">操作</button>
 *
 * 3. 多个权限(需要全部权限才显示)
 *    <button v-perms="{ perms: ['token.create', 'token.manage'], requireAll: true }">高级操作</button>
 *
 * 4. 在模板中:
 *    <button v-perms="'token.mint.create'">铸造代币</button>
 *    <div v-perms="['token.view', 'token.manage']">
 *      有查看或管理权限的内容
 *    </div>
 */
export const vPerms: Directive<HTMLElement, PermissionValue> = {
  mounted(el: HTMLElement, binding: DirectiveBinding<PermissionValue>) {
    const hasPermission = checkPermission(binding.value)

    if (!hasPermission) {
      // 没有权限则移除元素
      el.remove()
    }
  },

  updated(el: HTMLElement, binding: DirectiveBinding<PermissionValue>) {
    const hasPermission = checkPermission(binding.value)

    // 权限变化时,控制元素的显示/隐藏
    if (!hasPermission) {
      el.style.display = 'none'
    } else {
      el.style.display = ''
    }
  },
}

/**
 * 工具函数: 在 JS/TS 代码中检查权限
 *
 * @example
 * import { hasPermission } from '@/directives/permission'
 *
 * if (hasPermission('token.create')) {
 *   // 有权限的逻辑
 * }
 *
 * if (hasPermission(['token.create', 'token.update'])) {
 *   // 有其中一个权限的逻辑
 * }
 *
 * if (hasPermission(['token.create', 'token.manage'], true)) {
 *   // 需要两个权限都有的逻辑
 * }
 */
export function hasPermission(
  perms: string | string[],
  requireAll = false
): boolean {
  const permissionStore = usePermissionStore()
  return permissionStore.hasPermission(perms, requireAll)
}

/**
 * 工具函数: 在 JS/TS 代码中检查角色
 *
 * @example
 * import { hasRole } from '@/directives/permission'
 *
 * if (hasRole('admin')) {
 *   // 是管理员
 * }
 */
export function hasRole(
  roles: string | string[],
  requireAll = false
): boolean {
  const permissionStore = usePermissionStore()
  return permissionStore.hasRole(roles, requireAll)
}

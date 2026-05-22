import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo } from '../services/auth/api'
import { UserRoleEnum } from '../enums/account/userRoleEnum'

// localStorage 键名
const STORAGE_KEYS = {
  permissions: 'auth:permissions',
  roles: 'auth:roles',
} as const

/**
 * 从 localStorage 读取权限数据
 */
function loadPermissionsFromStorage(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEYS.permissions)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Failed to load permissions from localStorage:', error)
    return []
  }
}

/**
 * 从 localStorage 读取角色数据
 */
function loadRolesFromStorage(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEYS.roles)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Failed to load roles from localStorage:', error)
    return []
  }
}

/**
 * 保存权限到 localStorage
 */
function savePermissionsToStorage(perms: string[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEYS.permissions, JSON.stringify(perms))
  } catch (error) {
    console.error('Failed to save permissions to localStorage:', error)
  }
}

/**
 * 保存角色到 localStorage
 */
function saveRolesToStorage(roleList: string[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEYS.roles, JSON.stringify(roleList))
  } catch (error) {
    console.error('Failed to save roles to localStorage:', error)
  }
}

/**
 * 清除 localStorage 中的权限数据
 */
function clearStoragePermissions() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEYS.permissions)
  localStorage.removeItem(STORAGE_KEYS.roles)
}

/**
 * 权限管理 Store
 */
export const usePermissionStore = defineStore('permission', () => {
  // 用户权限列表 - 初始化时从 localStorage 恢复
  const permissions = ref<string[]>(loadPermissionsFromStorage())

  // 用户角色列表 - 初始化时从 localStorage 恢复
  const roles = ref<string[]>(loadRolesFromStorage())

 function setUserInfo(info?: UserInfo) {
  
    const {  multisigWallets = [] } = info || {}
    if ( multisigWallets && multisigWallets.length === 0 && !info?.roles?.includes(UserRoleEnum.SUPER_ADMIN)) {
      permissions.value = []
      roles.value = []
      return
    }
    setPermissions(info?.permissions)
    setRoles(info?.roles)
  }

  /**
   * 设置用户权限
   * @param perms 权限列表
   */
  function setPermissions(perms?: string[]) {
    permissions.value = perms || []
    // 同步到 localStorage
    savePermissionsToStorage(permissions.value)
  }

  /**
   * 设置用户角色
   * @param roleList 角色列表
   */
  function setRoles(roleList?: string[]) {
    roles.value = roleList || []
    // 同步到 localStorage
    saveRolesToStorage(roles.value)
  }

  /**
   * 清除所有权限和角色(用于登出)
   */
  function clearPermissions() {
    permissions.value = []
    roles.value = []
    // 清除 localStorage
    clearStoragePermissions()
  }

  /**
   * 检查是否有指定权限(单个或多个)
   * @param perm 权限字符串或权限数组
   * @param requireAll 是否需要全部权限(仅当传入数组时有效),默认为false(只需要一个)
   * @returns 是否有权限
   */
  function hasPermission(perm: string | string[], requireAll = false): boolean {
    if (!perm) return true

    // 如果是数组,检查多个权限
    if (Array.isArray(perm)) {
      if (perm.length === 0) return true

      if (requireAll) {
        // 需要全部权限
        return perm.every(p => permissions.value.includes(p))
      } else {
        // 只需要其中一个权限
        return perm.some(p => permissions.value.includes(p))
      }
    }

    // 如果是字符串,检查单个权限
    return permissions.value.includes(perm)
  }

  /**
   * 检查是否有指定角色
   * @param role 角色字符串或角色数组
   * @param requireAll 是否需要全部角色(仅当传入数组时有效),默认为false(只需要一个)
   * @returns 是否有角色
   */
  function hasRole(role: string | string[], requireAll = false): boolean {
    if (!role) return true

    if (Array.isArray(role)) {
      if (role.length === 0) return true

      if (requireAll) {
        return role.every(r => roles.value.includes(r))
      } else {
        return role.some(r => roles.value.includes(r))
      }
    }

    return roles.value.includes(role)
  }

  return {
    permissions: computed(() => permissions.value),
    roles: computed(() => roles.value),
    setPermissions,
    setRoles,
    clearPermissions,
    hasPermission,
    hasRole,
    setUserInfo
  }
})

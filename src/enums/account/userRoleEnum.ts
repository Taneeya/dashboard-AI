/** 用户角色枚举（与接口字段值一致） */
export const UserRoleEnum = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  TOKEN_MANAGER: 'TOKEN_MANAGER',
  ASSET_MANAGER: 'ASSET_MANAGER',
} as const

export type UserRoleEnum = (typeof UserRoleEnum)[keyof typeof UserRoleEnum]

/** 用户角色 i18n key 映射 */
export const UserRoleI18nKeyMap: Record<UserRoleEnum, string> = {
  [UserRoleEnum.SUPER_ADMIN]: 'account.userRole.SUPER_ADMIN',
  [UserRoleEnum.TOKEN_MANAGER]: 'account.userRole.TOKEN_MANAGER',
  [UserRoleEnum.ASSET_MANAGER]: 'account.userRole.ASSET_MANAGER',
}

/** 用户角色头像颜色映射 */
export const UserRoleColorMap: Record<UserRoleEnum, string> = {
  [UserRoleEnum.SUPER_ADMIN]: '#f59e0b',
  [UserRoleEnum.TOKEN_MANAGER]: '#3b82f6',
  [UserRoleEnum.ASSET_MANAGER]: '#22c55e',
}

/** 用户角色列表（用于下拉选择） */
export const UserRoleList: { value: UserRoleEnum; labelKey: string }[] = [
  { value: UserRoleEnum.SUPER_ADMIN, labelKey: 'account.userRole.SUPER_ADMIN' },
  { value: UserRoleEnum.TOKEN_MANAGER, labelKey: 'account.userRole.TOKEN_MANAGER' },
  { value: UserRoleEnum.ASSET_MANAGER, labelKey: 'account.userRole.ASSET_MANAGER' },
]

/** 可分配角色列表（排除超级管理员） */
export const AssignableRoleList: { value: UserRoleEnum; labelKey: string }[] = [
  { value: UserRoleEnum.TOKEN_MANAGER, labelKey: 'account.userRole.TOKEN_MANAGER' },
  { value: UserRoleEnum.ASSET_MANAGER, labelKey: 'account.userRole.ASSET_MANAGER' },
]

/**
 * 角色显示名 → 枚举 code 反查表
 * API 的 permissions 字段直接返回中文显示名，通过此表反查枚举
 */
export const RoleNameToEnumMap: Record<string, UserRoleEnum> = {
  '管理員': UserRoleEnum.SUPER_ADMIN,
  '管理员': UserRoleEnum.SUPER_ADMIN,
  'Token管理': UserRoleEnum.TOKEN_MANAGER,
  '資產管理': UserRoleEnum.ASSET_MANAGER,
  '资产管理': UserRoleEnum.ASSET_MANAGER,
}

/** 通过显示名列表获取主要角色 code（优先级：SUPER_ADMIN > ASSET_MANAGER > TOKEN_MANAGER） */
export function getPrimaryRoleFromNames(names: string[]): UserRoleEnum {
  const codes = names.map(n => RoleNameToEnumMap[n]).filter(Boolean) as UserRoleEnum[]
  if (codes.includes(UserRoleEnum.SUPER_ADMIN)) return UserRoleEnum.SUPER_ADMIN
  if (codes.includes(UserRoleEnum.ASSET_MANAGER)) return UserRoleEnum.ASSET_MANAGER
  return UserRoleEnum.TOKEN_MANAGER
}

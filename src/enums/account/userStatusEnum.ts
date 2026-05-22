/** 用户状态枚举（与接口字段值一致） */
export const UserStatusEnum = {
  ACTIVE: 'ACTIVE',
  DISABLED: 'DISABLED',
} as const

export type UserStatusEnum = (typeof UserStatusEnum)[keyof typeof UserStatusEnum]

/** 用户状态 i18n key 映射 */
export const UserStatusI18nKeyMap: Record<UserStatusEnum, string> = {
  [UserStatusEnum.ACTIVE]: 'account.userStatus.ACTIVE',
  [UserStatusEnum.DISABLED]: 'account.userStatus.DISABLED',
}

/** 用户状态列表（用于下拉选择） */
export const UserStatusList: { value: UserStatusEnum; labelKey: string }[] = [
  { value: UserStatusEnum.ACTIVE, labelKey: 'account.userStatus.ACTIVE' },
  { value: UserStatusEnum.DISABLED, labelKey: 'account.userStatus.DISABLED' },
]

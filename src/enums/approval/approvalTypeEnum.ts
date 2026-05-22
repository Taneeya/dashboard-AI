/** 审核类型枚举（与接口字段值一致） */
export const ApprovalTypeEnum = {
  TOKEN_MINT: 'TOKEN_MINT',
  TOKEN_BURN: 'TOKEN_BURN',
  TOKEN_TRANSFER: 'TOKEN_TRANSFER',
  TOKEN_CREATE: 'TOKEN_CREATE',
  USER_DISTRIBUTE: 'USER_DISTRIBUTE',
} as const

export type ApprovalTypeEnum = (typeof ApprovalTypeEnum)[keyof typeof ApprovalTypeEnum]

/** 审核类型 i18n key 映射 */
export const ApprovalTypeI18nKeyMap: Record<ApprovalTypeEnum, string> = {
  [ApprovalTypeEnum.TOKEN_MINT]: 'approval.type.TOKEN_MINT',
  [ApprovalTypeEnum.TOKEN_BURN]: 'approval.type.TOKEN_BURN',
  [ApprovalTypeEnum.TOKEN_TRANSFER]: 'approval.type.TOKEN_TRANSFER',
  [ApprovalTypeEnum.TOKEN_CREATE]: 'approval.type.TOKEN_CREATE',
  [ApprovalTypeEnum.USER_DISTRIBUTE]: 'approval.type.USER_DISTRIBUTE',
}

/** 审核类型标签颜色映射 */
export const ApprovalTypeColorMap: Record<ApprovalTypeEnum, string> = {
  [ApprovalTypeEnum.TOKEN_MINT]: '#10b981',
  [ApprovalTypeEnum.TOKEN_BURN]: '#ef4444',
  [ApprovalTypeEnum.TOKEN_TRANSFER]: '#3b82f6',
  [ApprovalTypeEnum.TOKEN_CREATE]: '#8b5cf6',
  [ApprovalTypeEnum.USER_DISTRIBUTE]: '#f59e0b',
}

/** 审核类型列表（用于下拉选择） */
export const ApprovalTypeList: { value: ApprovalTypeEnum; labelKey: string }[] = [
  { value: ApprovalTypeEnum.TOKEN_MINT, labelKey: 'approval.type.TOKEN_MINT' },
  { value: ApprovalTypeEnum.TOKEN_BURN, labelKey: 'approval.type.TOKEN_BURN' },
  { value: ApprovalTypeEnum.TOKEN_TRANSFER, labelKey: 'approval.type.TOKEN_TRANSFER' },
  { value: ApprovalTypeEnum.TOKEN_CREATE, labelKey: 'approval.type.TOKEN_CREATE' },
  { value: ApprovalTypeEnum.USER_DISTRIBUTE, labelKey: 'approval.type.USER_DISTRIBUTE' },
]

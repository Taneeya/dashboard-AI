/** 审核状态枚举（与接口字段值一致） */
export const ApprovalStatusEnum = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SUBMITTED: 'SUBMITTED',
  FAILED: 'FAILED',
  COMPLETED: 'COMPLETED',
} as const

export type ApprovalStatusEnumType = (typeof ApprovalStatusEnum)[keyof typeof ApprovalStatusEnum]

/** 审核状态 i18n key 映射 */
export const ApprovalStatusI18nKeyMap: Record<ApprovalStatusEnumType, string> = {
  [ApprovalStatusEnum.PENDING]: 'approval.status.PENDING',
  [ApprovalStatusEnum.APPROVED]: 'approval.status.APPROVED',
  [ApprovalStatusEnum.REJECTED]: 'approval.status.REJECTED',
  [ApprovalStatusEnum.SUBMITTED]: 'approval.status.SUBMITTED',
  [ApprovalStatusEnum.FAILED]: 'approval.status.FAILED',
  [ApprovalStatusEnum.COMPLETED]: 'approval.status.COMPLETED',
}

export const getApprovalStatusI18nKey = (status?: string): string => {
  if(!status) return '-'
  return ApprovalStatusI18nKeyMap[status as ApprovalStatusEnumType] || status
}

/** 审核状态标签样式映射 */
export const ApprovalStatusTagMap: Record<ApprovalStatusEnumType, string> = {
  [ApprovalStatusEnum.PENDING]: 'bg-blue-100 text-blue-700',
  [ApprovalStatusEnum.APPROVED]: 'bg-emerald-100 text-emerald-700',
  [ApprovalStatusEnum.REJECTED]: 'bg-red-100 text-red-700',
  [ApprovalStatusEnum.SUBMITTED]: 'bg-amber-100 text-amber-700',
  [ApprovalStatusEnum.FAILED]: 'bg-rose-100 text-rose-700',
  [ApprovalStatusEnum.COMPLETED]: 'bg-green-100 text-green-700',
}

export const getApprovalStatusTagClass = (status?: string): string => { 
  if(!status) return ''
  return ApprovalStatusTagMap[status as ApprovalStatusEnumType] || ''
}

/** 审核状态列表（用于下拉选择） */
export const ApprovalStatusList: { value: ApprovalStatusEnumType; labelKey: string }[] = [
  { value: ApprovalStatusEnum.PENDING, labelKey: 'approval.status.PENDING' },
  { value: ApprovalStatusEnum.APPROVED, labelKey: 'approval.status.APPROVED' },
  { value: ApprovalStatusEnum.REJECTED, labelKey: 'approval.status.REJECTED' },
]

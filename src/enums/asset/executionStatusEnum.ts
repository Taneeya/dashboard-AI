/** 执行状态枚举（与接口字段值一致） */
export const ExecutionStatusEnum = {
  PENDING: 'Pending',
  EXECUTING: 'Executing',
  COMPLETED: 'Completed',
} as const

export type ExecutionStatusEnumType = (typeof ExecutionStatusEnum)[keyof typeof ExecutionStatusEnum]

/** 执行状态 i18n key 映射 */
export const ExecutionStatusI18nKeyMap: Record<ExecutionStatusEnumType, string> = {
  [ExecutionStatusEnum.PENDING]: 'asset.executionStatus.pending',
  [ExecutionStatusEnum.EXECUTING]: 'asset.executionStatus.EXECUTING',
  [ExecutionStatusEnum.COMPLETED]: 'asset.executionStatus.completed',
}

export const getExecutionStatusI18nKeyMap = (status?: string) => {
  if (!status) return '-'
  return ExecutionStatusI18nKeyMap[status as ExecutionStatusEnumType] ?? status
}

/** 执行状态颜色映射 */
export const ExecutionStatusColorMap: Record<ExecutionStatusEnumType, string> = {
  [ExecutionStatusEnum.PENDING]: 'text-amber-500',     // amber-500 - 待执行
  [ExecutionStatusEnum.EXECUTING]: 'text-blue-500',   // blue-500 - 执行中
  [ExecutionStatusEnum.COMPLETED]: 'text-green-500',   // green-500 - 完成
}


export const getExecutionStatusColorMap=(status?: string)=>{
if (!status) return 'text-amber-500'
  return ExecutionStatusColorMap[status as ExecutionStatusEnumType] ?? 'text-amber-500'
}
/** 执行状态 Tag 样式映射 */
export const ExecutionStatusTagMap: Record<ExecutionStatusEnumType, string> = {
  [ExecutionStatusEnum.PENDING]: 'bg-amber-100 text-amber-700',
  [ExecutionStatusEnum.EXECUTING]: 'bg-blue-100 text-blue-700',
  [ExecutionStatusEnum.COMPLETED]: 'bg-green-100 text-green-700',
}

/** 执行状态列表（用于下拉选择） */
export const ExecutionStatusList: { value: ExecutionStatusEnumType; labelKey: string }[] = [
  { value: ExecutionStatusEnum.PENDING, labelKey: 'asset.executionStatus.PENDING' },
  { value: ExecutionStatusEnum.EXECUTING, labelKey: 'asset.executionStatus.EXECUTING' },
  { value: ExecutionStatusEnum.COMPLETED, labelKey: 'asset.executionStatus.COMPLETED' },
]

/** 资产执行类型枚举（与接口字段值一致） */
export const AssetExecutionTypeEnum = {
  ADD: 'ADD',
  MINT: 'MINT',
  BURN: 'BURN',
  TRANSFER: 'TRANSFER',
} as const

export type AssetExecutionTypeEnumType = (typeof AssetExecutionTypeEnum)[keyof typeof AssetExecutionTypeEnum]

/** 资产执行类型 i18n key 映射 */
export const AssetExecutionTypeI18nKeyMap: Record<AssetExecutionTypeEnumType, string> = {
  [AssetExecutionTypeEnum.ADD]: 'asset.executionType.ADD',
  [AssetExecutionTypeEnum.MINT]: 'asset.executionType.MINT',
  [AssetExecutionTypeEnum.BURN]: 'asset.executionType.BURN',
  [AssetExecutionTypeEnum.TRANSFER]: 'asset.executionType.TRANSFER',
}

export const getAssetExecutionTypeI18nKeyMap = (type?: string) => {
  if (!type) return '-'
  return AssetExecutionTypeI18nKeyMap[type as AssetExecutionTypeEnumType] ?? type
}


/** 资产执行类型颜色映射 */
export const AssetExecutionTypeColorMap: Record<AssetExecutionTypeEnumType, string> = {
  [AssetExecutionTypeEnum.ADD]: '#10b981',      // green-500 - 新增
  [AssetExecutionTypeEnum.MINT]: '#3b82f6',     // blue-500 - 铸造
  [AssetExecutionTypeEnum.BURN]: '#f59e0b',     // amber-500 - 销毁
  [AssetExecutionTypeEnum.TRANSFER]: '#8b5cf6', // violet-500 - 转账
}

/** 资产执行类型 Tag 样式映射 */
export const AssetExecutionTypeTagMap: Record<AssetExecutionTypeEnumType, string> = {
  [AssetExecutionTypeEnum.ADD]: 'bg-green-100 text-green-700',
  [AssetExecutionTypeEnum.MINT]: 'bg-blue-100 text-blue-700',
  [AssetExecutionTypeEnum.BURN]: 'bg-amber-100 text-amber-700',
  [AssetExecutionTypeEnum.TRANSFER]: 'bg-violet-100 text-violet-700',
}

/** 资产执行类型列表（用于下拉选择） */
export const AssetExecutionTypeList: { value: AssetExecutionTypeEnumType; labelKey: string }[] = [
  { value: AssetExecutionTypeEnum.ADD, labelKey: 'asset.executionType.ADD' },
  { value: AssetExecutionTypeEnum.MINT, labelKey: 'asset.executionType.MINT' },
  { value: AssetExecutionTypeEnum.BURN, labelKey: 'asset.executionType.BURN' },
  { value: AssetExecutionTypeEnum.TRANSFER, labelKey: 'asset.executionType.TRANSFER' },
]

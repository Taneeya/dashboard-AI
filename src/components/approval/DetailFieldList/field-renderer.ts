/**
 * 审批详情字段列表组件 - 字段渲染器
 */

import type { FieldConfig } from './types'
import { FieldType } from './types'
import { formatNumber, formatAddressShort } from '@/lib/format'

/**
 * 从数据中获取字段值
 */
export function getFieldValue(
  data: Record<string, any>,
  config: FieldConfig
): any {
  if (!data) return null

  // 使用自定义取值函数
  if (config.getValue) {
    return config.getValue(data)
  }

  // 默认取值
  return data[config.key]
}

/**
 * 格式化字段值用于显示
 */
export function formatFieldValue(
  value: any,
  config: FieldConfig,
  t: (key: string) => string
): string {
  if (value === null || value === undefined || value === '') {
    return '-'
  }

  // 使用自定义格式化函数
  if (config.format) {
    return config.format(value)
  }

  // 根据类型格式化
  switch (config.type) {
    case FieldType.NUMBER:
      return formatNumber(value)

    case FieldType.ADDRESS:
      return formatAddressShort(value)

    case FieldType.ENUM:
      if (config.enumMap && config.enumMap[value]) {
        return t(config.enumMap[value])
      }
      return String(value)

    case FieldType.TEXT:
    case FieldType.LINK:
    default:
      return String(value)
  }
}

/**
 * 判断字段是否应该显示
 */
export function shouldShowField(
  data: Record<string, any>,
  config: FieldConfig
): boolean {
  const value = getFieldValue(data, config)
  return value !== null && value !== undefined && value !== ''
}

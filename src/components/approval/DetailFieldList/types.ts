/**
 * 审批详情字段列表组件 - 类型定义
 */

/**
 * 字段类型
 */
export const FieldType = {
  TEXT: 'TEXT', // 普通文本
  NUMBER: 'NUMBER', // 数字（需格式化）
  ADDRESS: 'ADDRESS', // 钱包地址（需缩短+复制）
  LINK: 'LINK', // 链接
  ENUM: 'ENUM', // 枚举值（需翻译）
} as const

export type FieldType = (typeof FieldType)[keyof typeof FieldType]

/**
 * 字段配置
 */
export interface FieldConfig {
  /** 字段键（对应数据中的字段名） */
  key: string
  /** 字段标签的 i18n key */
  labelKey: string
  /** 字段类型 */
  type: FieldType
  /** 枚举映射（仅 ENUM 类型需要） */
  enumMap?: Record<string, string>
  /** 自定义格式化函数（可选） */
  format?: (value: any) => string
  /** 自定义取值函数（可选，用于处理嵌套数据） */
  getValue?: (data: Record<string, any>) => any
}

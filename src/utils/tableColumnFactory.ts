import type { TableColumn } from '@/components/ui/DataTable.vue'
import { formatDateTimeHK, formatDateHK, formatNumber, shortenAddress } from '@/lib/format'

/**
 * 表格列配置工厂函数
 * 提供快速创建常见列类型的工具函数
 */

/**
 * 创建基础文本列
 */
export function createTextColumn<T>(
  key: string,
  label: string,
  field: keyof T,
  options?: {
    width?: string
    align?: 'left' | 'center' | 'right'
    className?: string
  }
): TableColumn<T> {
  return {
    key,
    label,
    field,
    width: options?.width,
    align: options?.align || 'left',
    className: options?.className || 'font-medium text-slate-900',
  }
}

/**
 * 创建日期时间列
 */
export function createDateTimeColumn<T>(
  key: string,
  label: string,
  field: keyof T,
  options?: {
    width?: string
    format?: 'datetime' | 'date'
  }
): TableColumn<T> {
  return {
    key,
    label,
    field,
    width: options?.width,
    formatter: (value) => {
      if (!value) return '-'
      return options?.format === 'date' ? formatDateHK(value) : formatDateTimeHK(value)
    },
    className: 'font-medium text-slate-600',
  }
}

/**
 * 创建数字列
 */
export function createNumberColumn<T>(
  key: string,
  label: string,
  field: keyof T,
  options?: {
    width?: string
    align?: 'left' | 'center' | 'right'
    decimals?: number
    prefix?: string
    suffix?: string
  }
): TableColumn<T> {
  return {
    key,
    label,
    field,
    width: options?.width,
    align: options?.align || 'right',
    formatter: (value) => {
      if (value === null || value === undefined) return '-'
      const formatted = formatNumber(value, options?.decimals)
      return `${options?.prefix || ''}${formatted}${options?.suffix || ''}`
    },
    className: 'font-medium text-slate-900',
  }
}

/**
 * 创建地址列（钱包地址、合约地址等）
 */
export function createAddressColumn<T>(
  key: string,
  label: string,
  field: keyof T,
  options?: {
    width?: string
    shorten?: boolean
  }
): TableColumn<T> {
  return {
    key,
    label,
    field,
    width: options?.width,
    formatter: (value) => {
      if (!value) return '-'
      return options?.shorten !== false ? shortenAddress(value) : value
    },
    className: 'font-medium text-slate-600 font-mono',
  }
}

/**
 * 创建枚举列（需要使用插槽渲染国际化文本）
 */
export function createEnumColumn<T>(
  key: string,
  label: string,
  field: keyof T,
  options?: {
    width?: string
    align?: 'left' | 'center' | 'right'
    className?: string
  }
): TableColumn<T> {
  return {
    key,
    label,
    field,
    width: options?.width,
    align: options?.align || 'left',
    className: options?.className || 'font-medium text-slate-900',
  }
}

/**
 * 创建状态标签列
 */
export function createStatusColumn<T>(
  key: string,
  label: string,
  field?: keyof T
): TableColumn<T> {
  return {
    key,
    label,
    field,
    align: 'center',
  }
}

/**
 * 创建操作列
 */
export function createActionColumn<T>(
  key: string = 'actions',
  label: string = 'common.actions',
  options?: {
    width?: string
  }
): TableColumn<T> {
  return {
    key,
    label,
    width: options?.width,
    align: 'center',
  }
}

/**
 * 创建链接列
 */
export function createLinkColumn<T>(
  key: string,
  label: string,
  field?: keyof T,
  options?: {
    width?: string
  }
): TableColumn<T> {
  return {
    key,
    label,
    field,
    width: options?.width,
    align: 'center',
  }
}

/**
 * 创建货币列
 */
export function createCurrencyColumn<T>(
  key: string,
  label: string,
  field: keyof T,
  currency: string = 'USD',
  options?: {
    width?: string
    decimals?: number
  }
): TableColumn<T> {
  return createNumberColumn(key, label, field, {
    width: options?.width,
    align: 'right',
    decimals: options?.decimals ?? 2,
    suffix: ` ${currency}`,
  })
}

/**
 * 创建百分比列
 */
export function createPercentColumn<T>(
  key: string,
  label: string,
  field: keyof T,
  options?: {
    width?: string
    decimals?: number
  }
): TableColumn<T> {
  return createNumberColumn(key, label, field, {
    width: options?.width,
    align: 'right',
    decimals: options?.decimals ?? 2,
    suffix: '%',
  })
}

/**
 * 批量创建列配置
 */
export function createColumns<T>(
  configs: Array<{
    type: 'text' | 'datetime' | 'date' | 'number' | 'address' | 'enum' | 'status' | 'action' | 'link' | 'currency' | 'percent'
    key: string
    label: string
    field?: keyof T
    options?: any
  }>
): TableColumn<T>[] {
  return configs.map((config) => {
    switch (config.type) {
      case 'text':
        return createTextColumn(config.key, config.label, config.field!, config.options)
      case 'datetime':
        return createDateTimeColumn(config.key, config.label, config.field!, { ...config.options, format: 'datetime' })
      case 'date':
        return createDateTimeColumn(config.key, config.label, config.field!, { ...config.options, format: 'date' })
      case 'number':
        return createNumberColumn(config.key, config.label, config.field!, config.options)
      case 'address':
        return createAddressColumn(config.key, config.label, config.field!, config.options)
      case 'enum':
        return createEnumColumn(config.key, config.label, config.field!, config.options)
      case 'status':
        return createStatusColumn(config.key, config.label, config.field)
      case 'action':
        return createActionColumn(config.key, config.label, config.options)
      case 'link':
        return createLinkColumn(config.key, config.label, config.field, config.options)
      case 'currency':
        return createCurrencyColumn(config.key, config.label, config.field!, config.options?.currency, config.options)
      case 'percent':
        return createPercentColumn(config.key, config.label, config.field!, config.options)
      default:
        return createTextColumn(config.key, config.label, config.field!, config.options)
    }
  })
}

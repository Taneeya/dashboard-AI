/**
 * 审批详情字段列表组件 - 字段配置
 */

import type { FieldConfig } from './types'
import { FieldType } from './types'

/**
 * 获取 DistributionType 值（处理可能的对象格式）
 */
function getDistributionType(data: Record<string, any>): string | null {
  const distType = data.DistributionType

  // 字符串格式
  if (typeof distType === 'string') {
    return distType
  }

  // 对象格式
  if (typeof distType === 'object' && distType !== null) {
    if ('VEST' in distType) return 'VEST'
    if ('INSTANT' in distType) return 'INSTANT'
  }

  return null
}

/**
 * 获取锁仓字段值（可能在根级别或 DistributionType 对象内）
 */
function getVestField(key: string) {
  return (data: Record<string, any>) => {
    // 先从根级别获取
    if (data[key]) {
      return data[key]
    }

    // 再从 DistributionType 对象内获取
    if (data.DistributionType && typeof data.DistributionType === 'object') {
      return data.DistributionType[key]
    }

    return null
  }
}

/**
 * 所有可用的字段配置
 */
export const FIELD_CONFIGS: Record<string, FieldConfig> = {
  // Token 相关字段
  TokenName: {
    key: 'TokenName',
    labelKey: 'approval.detail.tokenName',
    type: FieldType.TEXT,
  },
  Symbol: {
    key: 'Symbol',
    labelKey: 'approval.detail.tokenSymbol',
    type: FieldType.TEXT,
  },
  TokenType: {
    key: 'TokenType',
    labelKey: 'approval.detail.tokenType',
    type: FieldType.ENUM,
    enumMap: {
      UTILITY: 'token.type.functional',
      SECURITY: 'token.type.security',
    },
  },
  TotalAmount: {
    key: 'TotalAmount',
    labelKey: 'approval.detail.totalAmount',
    type: FieldType.NUMBER,
  },
  Amount: {
    key: 'Amount',
    labelKey: 'approval.detail.amount',
    type: FieldType.NUMBER,
  },
  ContractAddress: {
    key: 'ContractAddress',
    labelKey: 'approval.detail.contractAddress',
    type: FieldType.ADDRESS,
  },
  ContractName: {
    key: 'ContractName',
    labelKey: 'approval.detail.contractName',
    type: FieldType.TEXT,
  },
  ToWalletAddress: {
    key: 'ToWalletAddress',
    labelKey: 'approval.detail.toWalletAddress',
    type: FieldType.ADDRESS,
  },
  auditReportUrl: {
    key: 'auditReportUrl',
    labelKey: 'approval.detail.auditReport',
    type: FieldType.LINK,
  },

  // 分发相关字段
  TotalUsers: {
    key: 'TotalUsers',
    labelKey: 'approval.detail.totalUsers',
    type: FieldType.NUMBER,
  },
  DistributionType: {
    key: 'DistributionType',
    labelKey: 'approval.detail.distributionType',
    type: FieldType.ENUM,
    enumMap: {
      INSTANT: 'approval.detail.instant',
      VEST: 'approval.detail.vest',
    },
    getValue: getDistributionType,
  },
  StartTime: {
    key: 'StartTime',
    labelKey: 'approval.detail.startTime',
    type: FieldType.TEXT,
    getValue: getVestField('StartTime'),
  },
  UnlockPeriodDays: {
    key: 'UnlockPeriodDays',
    labelKey: 'approval.detail.unlockPeriodDays',
    type: FieldType.NUMBER,
    getValue: getVestField('UnlockPeriodDays'),
  },
  UnlockTimes: {
    key: 'UnlockTimes',
    labelKey: 'approval.detail.unlockTimes',
    type: FieldType.NUMBER,
    getValue: getVestField('UnlockTimes'),
  },
}

/**
 * 预定义的字段显示顺序
 */
export const DEFAULT_FIELD_ORDER: string[] = [
  'TotalUsers',
  'TokenName',
  'Symbol',
  'TokenType',
  'Amount',
  'TotalAmount',
  'ToWalletAddress',
  'ContractName',
  'ContractAddress',
  'auditReportUrl',
  'DistributionType',
  'StartTime',
  'UnlockPeriodDays',
  'UnlockTimes',
]

/**
 * 获取字段配置列表（按默认顺序）
 */
export function getFieldConfigs(fields?: string[]): FieldConfig[] {
  const fieldKeys = fields || DEFAULT_FIELD_ORDER
  return fieldKeys
    .map(key => FIELD_CONFIGS[key])
    .filter((config): config is FieldConfig => Boolean(config))
}

/**
 * 字典转换工具
 * 用于将后端返回的状态码转换为中文描述
 */

// 执行记录状态
export const OrderStatusDict = {
  PENDING: '待审批',
  APPROVED: '审批通过',
  REJECTED: '审批拒绝',
  SUBMITTED: '执行中',
  FAILED: '失败',
  COMPLETED: '完成',
} as const

// 审批状态
export const ApprovalStatusDict = {
  PENDING: '待审批',
  APPROVED: '审批通过',
  REJECTED: '审批拒绝',
} as const

// Token代币状态
export const TokenStatusDict = {
  PENDING: '待审核',
  ACTIVE: '正常',
  SUSPENDED: '暂停',
  RESTRICTED: '受限',
  INACTIVE: '已禁用',
  DEPRECATED: '已弃用',
  BLACKLISTED: '黑名单',
  TESTING: '测试专用',
} as const

// 账号状态（用于账号管理）
export const AccountStatusDict = {
  ACTIVE: '正常',
  DISABLED: '已禁用',
} as const

// 审核类型
export const ApprovalTypeDict = {
  TOKEN_MINT: '代币铸造',
  TOKEN_BURN: '代币销毁',
  TOKEN_TRANSFER: '代币转账',
  TOKEN_CREATE: '代币创建',
  USER_DISTRIBUTE: '用户分发',
} as const

// 状态类型
export type OrderStatus = keyof typeof OrderStatusDict
export type ApprovalStatus = keyof typeof ApprovalStatusDict
export type TokenStatus = keyof typeof TokenStatusDict
export type AccountStatus = keyof typeof AccountStatusDict
export type ApprovalTypeKey = keyof typeof ApprovalTypeDict

/**
 * 获取执行记录状态的中文描述
 * @param status 状态码
 * @returns 中文描述，如果状态码不存在则返回原值
 */
export function getOrderStatusText(status: string): string {
  return OrderStatusDict[status as OrderStatus] || status
}

/**
 * 获取审批状态的中文描述
 * @param status 状态码
 * @returns 中文描述，如果状态码不存在则返回原值
 */
export function getApprovalStatusText(status: string): string {
  return ApprovalStatusDict[status as ApprovalStatus] || status
}

/**
 * 获取Token代币状态的中文描述
 * @param status 状态码
 * @returns 中文描述，如果状态码不存在则返回原值
 */
export function getTokenStatusText(status: string): string {
  return TokenStatusDict[status as TokenStatus] || status
}

/**
 * 获取账号状态的中文描述
 * @param status 状态码
 * @returns 中文描述，如果状态码不存在则返回原值
 */
export function getAccountStatusText(status: string): string {
  return AccountStatusDict[status as AccountStatus] || status
}

/**
 * 获取审核类型的中文描述
 * @param type 类型码
 * @returns 中文描述，如果类型码不存在则返回原值
 */
export function getApprovalTypeText(type: string): string {
  return ApprovalTypeDict[type as ApprovalTypeKey] || type
}

/**
 * 通用的字典转换方法
 * @param status 状态码
 * @param type 字典类型
 * @returns 中文描述，如果状态码不存在则返回原值
 */
export function getDictText(
  status: string,
  type: 'order' | 'approval' | 'token' | 'account' | 'approvalType'
): string {
  switch (type) {
    case 'order':
      return getOrderStatusText(status)
    case 'approval':
      return getApprovalStatusText(status)
    case 'token':
      return getTokenStatusText(status)
    case 'account':
      return getAccountStatusText(status)
    case 'approvalType':
      return getApprovalTypeText(status)
    default:
      return status
  }
}

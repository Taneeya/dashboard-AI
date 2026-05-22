import type { TagVariant } from '@/components/ui/Tag.vue'
import { ApprovalStatusEnum } from '@/enums/approval'

/**
 * 审核状态到 Tag variant 的映射
 */
export const ApprovalStatusVariantMap: Record<string, TagVariant> = {
  [ApprovalStatusEnum.PENDING]: 'pending',
  [ApprovalStatusEnum.APPROVED]: 'approved',
  [ApprovalStatusEnum.REJECTED]: 'rejected',
  [ApprovalStatusEnum.SUBMITTED]: 'submitted',
  [ApprovalStatusEnum.FAILED]: 'failed',
  [ApprovalStatusEnum.COMPLETED]: 'completed',
}

/**
 * 获取审核状态对应的 Tag variant
 */
export function getApprovalStatusVariant(status?: string): TagVariant {  
  if (!status) return 'default'
  return ApprovalStatusVariantMap[status] || 'default'
}

/**
 * 用户状态到 Tag variant 的映射
 */
export const UserStatusVariantMap: Record<string, TagVariant> = {
  'ACTIVE': 'success',
  'DISABLED': 'danger',
  'PENDING': 'warning',
}

/**
 * 获取用户状态对应的 Tag variant
 */
export function getUserStatusVariant(status?: string): TagVariant {
  if (!status) return 'default'
  return UserStatusVariantMap[status] || 'default'
}

/**
 * 代币状态到 Tag variant 的映射
 */
export const TokenStatusVariantMap: Record<string, TagVariant> = {
  'ACTIVE': 'success',
  'INACTIVE': 'default',
  'PENDING': 'warning',
}

/**
 * 获取代币状态对应的 Tag variant
 */
export function getTokenStatusVariant(status?: string): TagVariant {
  if (!status) return 'default'
  return TokenStatusVariantMap[status] || 'default'
}

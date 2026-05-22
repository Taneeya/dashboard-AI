import type { ControllerReviewRecordListItem } from "@/api"

export type ApprovalType = 'token_add' | 'token_mint' | 'token_burn' | 'asset_user_distribution'

export type ApprovalStatus = 'pending' | 'approved' | 'rejected'

export type CurrentUserStatus = 'pending' | 'approved' | 'rejected' | 'not_involved'

export type ApproverStatus = 'approved' | 'rejected' | 'pending' | 'not_involved' | 'not_needed'

export interface Approver {
  id: string
  name: string
  email: string
  status: ApproverStatus
  time?: string
  reason?: string
  signature?: string
}

export interface BaseApprovalRecord {
  id: string
  approvalNo: string
  applyTime: string
  type: ApprovalType
  typeText?: string
  applicant: string
  status: ApprovalStatus
  statusText?: string
  approvers: Approver[]
  currentUserStatus: CurrentUserStatus
  threshold?: number
  totalApprovers?: number
  multisigAddress?: string
  approveUnsignedTx?: any
  rejectUnsignedTx?: any
  reviewRecords?: ControllerReviewRecordListItem[]
}

export interface TokenApprovalDetail {
  tokenName: string
  symbol: string
  tokenType: 'functional' | 'security'
  amount?: number
  contractAddress?: string
  auditReportUrl?: string
}

export interface AssetApprovalDetail {
  poolName: string
  poolAddress: string
  tokenName: string
  userCount: number
  totalTokens: number
  distributionType?: 'instant' | 'locked'
  startDate?: string
  unlockPeriod?: number
  unlockTimes?: number
  /** 任務隊列 ID（導出 Excel）；後端 JSON 亦可能出現 QueueId / taskQueueId，解析時一併兼容 */
  queueId?: number
}

export interface ApprovalRecord extends BaseApprovalRecord {
  detail: TokenApprovalDetail | AssetApprovalDetail
  taskPayload?: any
}

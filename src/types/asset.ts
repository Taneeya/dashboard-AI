import type { ControllerReviewRecordListItem } from '@/api'

export type TokenType = 'GMHT' | 'GMT' | 'GMW' | 'ArbitrumETH'

export type PoolType = 'multisig' | 'distribution'

export type DistributionContractType = 'VEST' | 'DISTRIBUTOR'

export interface DistributionPool {
  id: string
  name: string
  address: string // 合约地址
  multisigWalletAddress?: string // 多签钱包地址
  type: PoolType
  distributionType?: DistributionContractType // 分发合约类型：VEST=锁仓分发，DISTRIBUTOR=即时分发
  chainId?: string
  chainName?: string
  // 汇总数据（来自 API）
  totalBalance?: number // 总额汇总
  totalPendingAmount?: number // 锁仓汇总
  totalAvailable?: number // 可用汇总（计算值）
  contractAddress?: string
  totalUsers?: number
  balances: {
    token: TokenType
    tokenId?: number
    tokenSymbol?: string
    total: number
    available: number
    locked: number
    unitPrice: number
  }[]
}

/**
 * 分发类型配置
 */
export interface DistributionTypeConfig {
  /** 开始时间 */
  StartTime: string
  /** 解锁周期（天数） */
  UnlockPeriodDays: number
  /** 解锁次数 */
  UnlockTimes: number
  /** 锁仓类型标识 */
  VEST: string
}

/**
 * 资产任务负载数据
 */
export interface AssetPayloadVo {
  /** 合约地址 */
  ContractAddress: string
  /** 合约名称 */
  ContractName: string
  /** 分发类型配置 */
  DistributionType: DistributionTypeConfig
  /** 代币名称 */
  TokenName: string
  /** 总金额 */
  TotalAmount: string
  /** 总用户数 */
  TotalUsers: number
}



export interface DistributionRecord {
  id: string
  distributionId?: number
  launchTime: string
  type: 'instant' | 'locked'
  distributionType?: "VEST" | "INSTANT"
  typeText?: string
  tokenName: TokenType
  totalUsers: number
  totalTokens: number
  applicant: string
  status: 'approved' | 'rejected' | 'pending'
  oldStatus?: string
  executionStatus: {
    completedCount: string
    completedPercentage: number
    status: string
  }
  progress?: number
  executedCount?: number
  createdBy?: string
  approvalHistory: {
    id: string
    approver: string
    action: 'submit' | 'approve' | 'reject'
    time: string
    reason?: string
  }[]
  startDate?: string
  unlockPeriod?: number
  unlockTimes?: number
  distributionPool?: string
  distributionPoolAddress?: string
  approvedApprovers?: string[]
  rejectedApprovers?: string[]
  payload: AssetPayloadVo
  /** 审核记录列表 */
  reviewRecords?: ControllerReviewRecordListItem[]
}

export interface MultisigRecord {
  id: string
  launchTime: string
  tokenName: TokenType
  amount: number
  from: string
  fromName: string
  to: string
  toName: string
  applicant: string
  status: string
  executionStatus: 'executing' | 'completed' | 'failed'
  executionStatusText?: string
  typeText?: string
  type?: string
  txHash?: string
  approvalHistory: {
    id: string
    approver: string
    action: 'submit' | 'approve' | 'reject'
    time: string
    reason?: string
  }[]
}

export interface DistributionUser {
  id: string
  address: string
  amount: number
}

export type AssetTabKey = 'multisig' | 'distribution'

export type TokenType = 'functional' | 'security'

export interface Token {
  id: string
  name: string
  symbol: string
  tokenType: TokenType
  tokenTypeText?: string
  totalSupply: number
  currentSupply: number
  contractAddress: string
  auditReportUrl?: string
  createdAt: string
  status: 'active' | 'inactive'
  icon?: string
}

export interface ApproverRecord {
  id: string
  name: string
  email: string
  status: 'approved' | 'rejected' | 'pending'
  time?: string
  reason?: string
}

export interface ApprovalRecord {
  id: string
  type: 'add' | 'mint' | 'burn'
  tokenName: string
  symbol: string
  tokenType: TokenType
  amount?: number
  contractAddress?: string
  auditReportUrl?: string
  applicant: string
  applyTime: string
  approvers: ApproverRecord[]
  transactionHash?: string
  status?: 'executing' | 'failed' | 'completed'
  threshold?: number
  totalApprovers?: number
}

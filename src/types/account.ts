export type Permission = 'admin' | 'token' | 'fund'

export type AccountStatus = 'active' | 'disabled'

export type OperationType = 'add' | 'disable' | 'edit' | 'delete'

export interface Account {
  id: string
  email: string
  name: string
  walletAddress: string
  permission: Permission
  permissions?: string[] // 权限数组
  permissionText?: string
  createdAt: string
  status: AccountStatus
  statusText?: string
}

export interface OperationHistory {
  id: string
  targetId: string // 邮箱
  targetName: string // 姓名
  permission: Permission
  permissionText?: string
  operationType: OperationType
  operationTypeText?: string
  operator: string
  operationTime: string
}

export interface MultisigMember {
  id: string
  avatar?: string
  name: string
  email: string
  permission: string
  walletAddress: string
  joinedAt: string
}

export interface ControlledContract {
  id: string
  name: string
  contractAddress: string
}

export interface MultisigWallet {
  id: string
  name: string
  walletAddress: string
  network: string
  networkText?: string
  threshold: string
  thresholdText?: string
  controlledContractCount: number
  controlledContractCountText?: string
  createdAt: string
  members: MultisigMember[]
  controlledContracts: ControlledContract[]
}

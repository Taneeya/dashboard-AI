/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export enum ModelDistributionType {
  DistributionTypeInstant = "INSTANT",
  DistributionTypeVest = "VEST",
}

export interface ModelAssetAccount {
  accountCode?: string;
  accountName?: string;
  accountType?: string;
  createdAt?: string;
  id?: number;
  ownerEntity?: string;
  remark?: string;
  status?: string;
  updatedAt?: string;
}

export interface ModelAuditLog {
  action?: string;
  createdAt?: string;
  errorMessage?: string;
  id?: number;
  module?: string;
  operatorEmail?: string;
  operatorId?: number;
  operatorName?: string;
  requestIp?: string;
  requestMethod?: string;
  requestPath?: string;
  requestPayload?: string;
  responseCode?: string;
  result?: string;
  targetId?: string;
  targetName?: string;
  targetType?: string;
  traceId?: string;
  updatedAt?: string;
}

export interface ModelChainInfo {
  chainId?: string;
  chainName?: string;
  chainType?: string;
  createdAt?: string;
  explorerUrl?: string;
  id?: number;
  nativeDecimals?: number;
  nativeSymbol?: string;
  networkType?: string;
  rpcUrl?: string;
  updatedAt?: string;
}

export interface ModelDistributionDetail {
  amount?: string;
  createdAt?: string;
  distributedAmount?: string;
  distributionType?: ModelDistributionType;
  id?: number;
  pendingAmount?: string;
  proofs?: string;
  status?: number;
  taskId?: number;
  txHash?: string;
  updatedAt?: string;
  walletAddress?: string;
}

export interface ModelDistributionQueue {
  chainId?: string;
  createdAt?: string;
  externalId?: string;
  generatedAt?: string;
  id?: number;
  queueName?: string;
  status?: number;
  syncedAt?: string;
  tokenAddress?: string;
  tokenSymbol?: string;
  totalAmount?: string;
  totalUsers?: number;
  updatedAt?: string;
}

export interface ModelDistributionQueueUser {
  amount?: string;
  createdAt?: string;
  id?: number;
  queueId?: number;
  walletAddress?: string;
  xkongUserId?: string;
}

export interface ModelTokenContract {
  burnerAddress?: string;
  capAmount?: string;
  chainId?: string;
  contractAddress?: string;
  createdAt?: string;
  id?: number;
  minterAddress?: string;
  status?: string;
  tokenId?: number;
  updatedAt?: string;
}

export interface ModelTokenDistributionContract {
  chainId?: string;
  contractAddress?: string;
  contractName?: string;
  contractType?: string;
  createdAt?: string;
  deployTxHash?: string;
  id?: number;
  multisigWalletAddress?: string;
  status?: string;
  tokenContractAddress?: string;
  updatedAt?: string;
}

export interface ModelWalletAddress {
  accountId?: number;
  address?: string;
  addressTag?: string;
  businessType?: string;
  chainId?: string;
  createdAt?: string;
  custodyType?: string;
  id?: number;
  isDefault?: boolean;
  status?: string;
  updatedAt?: string;
}

export interface ServiceContactItem {
  /** 合约地址 */
  address?: string;
  /** 链ID */
  chainId?: string;
  /** 链名 */
  chainName?: string;
  /** 多签钱包地址 */
  multisigWalletAddress?: string;
  /** 合约名称 */
  name?: string;
  /** 合约类型 */
  type?: string;
}

export interface ServiceDistributionExecutionStatus {
  /** CompletedCount 已完成数量，格式："2/5"（2条已完成，总共5条） */
  completedCount?: string;
  /** CompletedPercentage 完成百分比，格式：40（表示40%） */
  completedPercentage?: number;
  /**
   * Status 执行状态：Pending、Executing、Completed
   * 根据 CompletedPercentage 判断：0% = Pending，100% = Completed，其他 = Executing
   */
  status?: string;
}

export interface ServiceDistributionTaskListItem {
  /** CreatedAt 发起时间 */
  createdAt?: string;
  /** CreatedBy 发起人 */
  createdBy?: string;
  /** DistributionID 分发任务ID */
  distributionId?: number;
  /** DistributionType 分发类型 */
  distributionType?: string;
  /** ExecutionStatus 执行状态 */
  executionStatus?: ServiceDistributionExecutionStatus;
  /** MultisigAddress 地址 */
  multisigAddress?: string;
  /** Payload 任務信息 */
  payload?: object;
  /** ProposalID 关联的提案ID（如果有） */
  proposalId?: number;
  /** ReviewRecordItems 审核记录（按审核时间降序；仅 status!=PENDING） */
  reviewRecords?: ServiceReviewRecordListItem[];
  /** Status 状态/执行状态 */
  status?: string;
  /** TaskNo 任务编号 */
  taskNo?: string;
  /** TokenSymbol 代币名称 */
  tokenSymbol?: string;
  /** TotalAmount 代币总数 */
  totalAmount?: string;
  /** TotalUsers 用户总数 */
  totalUsers?: number;
}

export interface ServiceMultisigWalletBalance {
  balance?: string;
  chainId?: string;
  walletAddress?: string;
  walletName?: string;
}

export interface ServiceMultisigWalletBasicInfo {
  createdAt?: string;
  id?: number;
  network?: string;
  thresholdM?: number;
  thresholdN?: number;
  walletAddress?: string;
  walletName?: string;
}

export interface ServiceMultisigWalletContractItem {
  contractAddress?: string;
  contractName?: string;
  id?: number;
}

export interface ServiceMultisigWalletDetail {
  basicInfo?: ServiceMultisigWalletBasicInfo;
  controlledContracts?: ServiceMultisigWalletContractItem[];
  members?: ServiceMultisigWalletMemberItem[];
}

export interface ServiceMultisigWalletListItem {
  /** 可选字段，前端部分接口需要 */
  chainId?: string;
  controlledContractCount?: number;
  createdAt?: string;
  id?: number;
  network?: string;
  thresholdM?: number;
  thresholdN?: number;
  walletAddress?: string;
  walletName?: string;
}

export interface ServiceMultisigWalletMemberItem {
  email?: string;
  id?: number;
  joinedAt?: string;
  memberName?: string;
  role?: string;
  walletAddress?: string;
}

export interface ServiceProposalListItem {
  businessType?: string;
  createdAt?: string;
  id?: number;
  initiatorName?: string;
  proposalNo?: string;
  status?: string;
}

export interface ServiceReviewRecordListItem {
  createdAt?: string;
  id?: number;
  signature?: string;
  status?: string;
  userId?: number;
  userName?: string;
}

export interface ControllerAccountHistoryListResponse {
  list?: ModelAuditLog[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerAccountListResponse {
  list?: ModelAssetAccount[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerAddProposalRequest {
  /** 提案类型 */
  businessType: string;
  /** 发起人姓名 */
  initiatorName: string;
  /**
   * 多签钱包地址
   * @example "0x..."
   */
  multisigAddress: string;
  /**
   * 多签 Safe nonce（required）
   * @example 0
   */
  nonce: number;
  /** 任务 payload */
  payload: string;
  /** 发起人签名 */
  signature: string;
}

export interface ControllerAddProposalResponse {
  id?: number;
  proposalNo?: string;
}

export interface ControllerAssetTransferOperationRecord {
  amount?: string;
  applicantName?: string;
  appliedAt?: any;
  from?: string;
  fromName?: string;
  orderId?: number;
  orderNo?: string;
  status?: string;
  to?: string;
  toName?: string;
  tokenId?: number;
  tokenName?: string;
  tokenSymbol?: string;
  txUrl?: string;
  type?: string;
}

export interface ControllerAssetTransferRecordListResponse {
  page?: number;
  pageSize?: number;
  total?: number;
  transferRecords?: ControllerAssetTransferOperationRecord[];
}

export interface ControllerChainListResponse {
  list?: ModelChainInfo[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerChangePasswordRequest {
  /**
   * RSA加密后的新密码
   * @example "Base64EncryptedNew"
   */
  encryptedNewPassword?: string;
  /**
   * RSA加密后的旧密码
   * @example "Base64EncryptedOld"
   */
  encryptedOldPassword?: string;
  /**
   * 密钥ID
   * @example "abc123xyz"
   */
  keyId?: string;
  /**
   * 明文新密码（向后兼容）
   * @example "NewPassword456"
   */
  newPassword?: string;
  /**
   * 明文旧密码（向后兼容）
   * @example "OldPassword123"
   */
  oldPassword?: string;
}

export interface ControllerChangePasswordResponse {
  changed?: boolean;
  nextStep?: string;
}

export interface ControllerClaimVestingRequest {
  /**
   * 本次确认数量（可选，用于确认上链，必须 > 0 且 ≤ pendingAmount）
   * @example "2500.125"
   */
  amount?: string;
  /**
   * 锁仓详情 ID（必填）
   * @example 12345
   */
  detailId: number;
  /**
   * 待确认数量（可选，用于记录发起领取但未上链的数量，必须 > 0）
   * @example "500.0"
   */
  pendingAmount?: string;
  /**
   * 代币合约地址（可选，用于额外验证）
   * @example "0xabcd1234..."
   */
  tokenAddress?: string;
  /**
   * 钱包地址（必填，用于验证所有权）
   * @example "0x1234..."
   */
  walletAddress: string;
}

export interface ControllerClaimVestingResponse {
  /**
   * 锁仓详情 ID
   * @example 12345
   */
  detailId?: number;
  /**
   * 更新后的已领取总量（distribution_details.distributed_amount）
   * @example "5000.25"
   */
  distributedAmount?: string;
  /**
   * 剩余可赎回数量（锁仓总量 - 已领取总量）
   * @example "5000.25"
   */
  remainingAmount?: string;
  /**
   * 更新后的状态：1=未执行，2=已执行（完全赎回），3=部分执行（部分赎回）
   * @example 3
   */
  status?: 1 | 2 | 3;
}

export interface ControllerClaimVestingResultResponse {
  /** @example 200 */
  code?: number;
  data?: ControllerClaimVestingResponse;
  /** @example "success" */
  message?: string;
}

export interface ControllerClaimableRecord {
  /**
   * 可赎回数量（实时计算：已解锁数量 - 已领取数量 - 等待数量，最小为 0）
   * @example "2000.125"
   */
  claimableAmount?: string;
  /**
   * 分发合约地址（distribution_tasks.contract_address）
   * @example "0x1234567890abcdef1234567890abcdef12345678"
   */
  contractAddress?: string;
  /**
   * 锁仓详情 ID（distribution_details.id）
   * @example 12345
   */
  detailId?: number;
  /**
   * 已领取数量（distribution_details.distributed_amount）
   * @example "2500.125"
   */
  distributedAmount?: string;
  /**
   * 未解锁数量（实时计算：总量 - 已解锁数量）
   * @example "5000.25"
   */
  lockedAmount?: string;
  /**
   * 下次解锁数量（实时计算：总量/总次数，全部解锁后为 "0"）
   * @example "2500.125"
   */
  nextUnlockAmount?: string;
  /**
   * 下次解锁时间（实时计算，ISO 8601 格式，全部解锁后为空字符串）
   * @example "2026-03-16T00:00:00Z"
   */
  nextUnlockTime?: string;
  /**
   * 等待数量（distribution_details.pending_amount，已发起但未确认上链的数量）
   * @example "500.0"
   */
  pendingAmount?: string;
  /**
   * Merkle 证明（distribution_details.proofs，用于链上赎回验证）
   * @example ["[\"0x1a2b...\"","\"0x3c4d...\"]"]
   */
  proofs?: string[];
  /**
   * 锁仓批次名称（distribution_tasks.queue_name）
   * @example "Seed Round Vesting - Q1 2026"
   */
  queueName?: string;
  /**
   * 锁仓开始时间（distribution_tasks.start_time，ISO 8601 格式）
   * @example "2026-01-15T00:00:00Z"
   */
  startTime?: string;
  /**
   * 状态：1=未执行（未赎回），2=已执行（完全赎回），3=部分执行（部分赎回）
   * @example 3
   */
  status?: 1 | 2 | 3;
  /**
   * 任务 ID（distribution_tasks.id）
   * @example 789
   */
  taskId?: number;
  /**
   * 代币合约地址（distribution_tasks.token_address）
   * @example "0xabcd1234..."
   */
  tokenAddress?: string;
  /**
   * 代币精度（token_infos.decimal）
   * @example 18
   */
  tokenDecimal?: number;
  /**
   * 代币符号（distribution_tasks.token_symbol）
   * @example "XKONG"
   */
  tokenSymbol?: string;
  /**
   * 锁仓总量（distribution_details.amount）
   * @example "10000.5"
   */
  totalAmount?: string;
  /**
   * 总锁仓天数（计算：UnlockPeriodDays × UnlockTimes）
   * @example 120
   */
  totalLockDays?: number;
  /**
   * 解锁周期天数（distribution_tasks.unlock_period_days）
   * @example 30
   */
  unlockPeriodDays?: number;
  /**
   * 总解锁次数（distribution_tasks.unlock_times）
   * @example 4
   */
  unlockTimes?: number;
  /**
   * 已解锁数量（实时计算：(总量/总次数)×已解锁次数）
   * @example "5000.25"
   */
  unlockedAmount?: string;
  /**
   * 已解锁次数（实时计算，基于当前时间）
   * @example 2
   */
  unlockedTimes?: number;
}

export interface ControllerClaimableRecordListData {
  list?: ControllerClaimableRecord[];
  /** @example 1 */
  page?: number;
  /** @example 20 */
  pageSize?: number;
  /** @example 100 */
  total?: number;
}

export interface ControllerClaimableRecordListResponse {
  /** @example 200 */
  code?: number;
  data?: ControllerClaimableRecordListData;
  /** @example "success" */
  message?: string;
}

export interface ControllerContactsResponse {
  /** 分发池 */
  distributions?: ServiceContactItem[];
  /** 资产池 */
  multisigWallets?: ServiceContactItem[];
}

export interface ControllerCreateAccountRequest {
  /** @example "机构A" */
  accountName: string;
  /** @example "INSTITUTION" */
  accountType: string;
  /** @example "XX公司" */
  ownerEntity?: string;
  /** @example "备注" */
  remark?: string;
  /** @example "ACTIVE" */
  status?: string;
}

export interface ControllerCreateChainRequest {
  /** @example "1" */
  chainId: string;
  /** @example "以太坊主网" */
  chainName: string;
  /** @example "public" */
  chainType: "public" | "consortium" | "private";
  /** @example "https://etherscan.io" */
  explorerUrl?: string;
  /** @example 18 */
  nativeDecimals?: number;
  /** @example "ETH" */
  nativeSymbol: string;
  /** @example "mainnet" */
  networkType: "mainnet" | "testnet" | "devnet";
  /** @example "https://rpc.ankr.com/eth" */
  rpcUrl: string;
}

export interface ControllerCreateDistributionRequest {
  /** @example "0x..." */
  signature: string;
  /** @example "DIST20260320120000" */
  taskNo: string;
}

export interface ControllerCreateDistributionResponse {
  approvalNo?: string;
  taskId?: number;
  taskNo?: string;
}

export interface ControllerCreateDistributionUnsignedTxRequest {
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  contractAddress?: string;
  /** @example "DISTRIBUTOR" */
  contractType?: "DISTRIBUTOR" | "Vest";
  /** @example "INSTANT" */
  distributionType?: "INSTANT" | "VEST";
  /** @example "xkong_queue_001" */
  externalId?: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  multisigAddress?: string;
  /** @example "2026-03-19 10:00:00" */
  startTime?: string;
  /** @example "QUEUE" */
  targetType: "QUEUE" | "USER";
  /** @example 1 */
  tokenId?: number;
  /** @example 120 */
  unlockDays?: number;
  /** @example 4 */
  unlockTimes?: number;
  users?: ControllerCreateDistributionUserRequest[];
}

export interface ControllerCreateDistributionUserRequest {
  /** @example "1000.5" */
  amount: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  walletAddress: string;
}

export interface ControllerCreatePermissionRequest {
  /** @example "自定義權限描述" */
  description?: string;
  /** @example "GET" */
  method?: string;
  /** @example "custom" */
  module: string;
  /** @example "/api/v1/custom" */
  path?: string;
  /** @example "custom.permission" */
  permissionCode: string;
  /** @example "自定義權限" */
  permissionName: string;
  /** @example "API" */
  permissionType: string;
}

export interface ControllerCreateRoleRequest {
  /** @example "自定義角色描述" */
  description?: string;
  /** @example [1,2,3] */
  permissionIds?: number[];
  /** @example "CUSTOM_ROLE" */
  roleCode: string;
  /** @example "自定義角色" */
  roleName: string;
  /** @example "ACTIVE" */
  status?: string;
}

export interface ControllerCreateTaskQueueRequest {
  /** @example "1" */
  chainId: string;
  /** @example "xkong_queue_001" */
  externalId: string;
  /** @example "2026-03-19 10:00:00" */
  generatedAt: string;
  /** @example "xkong 队列A" */
  queueName: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  tokenAddress: string;
  /** @example "ETH" */
  tokenSymbol: string;
  /** @example "2000" */
  totalAmount?: string;
  /** @example 2 */
  totalUsers?: number;
  users?: ControllerCreateTaskQueueUserRequest[];
}

export interface ControllerCreateTaskQueueResponse {
  queue?: ModelDistributionQueue;
}

export interface ControllerCreateTaskQueueUserRequest {
  /** @example "1000.5" */
  amount: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  walletAddress: string;
  /** @example "u_123" */
  xkongUserId: string;
}

export interface ControllerCreateTokenDistributionContractRequest {
  /** @example "1" */
  chainId: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  contractAddress: string;
  /** @example "Distributor Contract" */
  contractName?: string;
  /** @example "DISTRIBUTOR" */
  contractType?: string;
  /** @example "0x0000000000000000000000000000000000000000000000000000000000000000" */
  deployTxHash?: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  multisigWalletAddress?: string;
  /** @example "ACTIVE" */
  status?: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  tokenContractAddress: string;
}

export interface ControllerCreateTokenOrderRequest {
  /** @example "1000000" */
  amount: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  fromWalletAddress?: string;
  /** @example "0x..." */
  signature: string;
  /** @example "MINT" */
  type: "MINT" | "BURN" | "TRANSFER";
  /** @example "{"to":"0x1234567890abcdef1234567890abcdef12345678","value":"0","data":"0x","operation":0,"safeTxGas":"0","baseGas":"0","gasPrice":"0","gasToken":"0x0000000000000000000000000000000000000000","refundReceiver":"0x0000000000000000000000000000000000000000"}" */
  unsignedTx: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  walletAddress?: string;
}

export interface ControllerCreateTokenRequest {
  auditReportUrl?: string;
  /**
   * @default "137"
   * @example "测试链11155111, 生产Polygon: 137"
   */
  chainId?: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  contractAddress: string;
  decimals?: number;
  tokenName?: string;
  tokenSymbol?: string;
  /** @example "UTILITY" */
  tokenType?: "SECURITY" | "UTILITY";
  totalSupply?: string;
}

export interface ControllerCreateUserRequest {
  /** @example "operator@example.com" */
  email: string;
  /** @example "王小明" */
  fullName: string;
  /** @example ["TOKEN_MANAGER"] */
  roleCodes?: ("TOKEN_MANAGER" | "ASSET_MANAGER")[];
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  walletAddress: string;
}

export interface ControllerCreateUserResponse {
  initialPassword?: string;
  user?: ControllerManagedUserListItem;
}

export interface ControllerCreateWalletAddressRequest {
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  address: string;
  /** @example "hot-wallet-1" */
  addressTag?: string;
  /** @example "MULTISIG" */
  businessType?: string;
  /** @example "1" */
  chainId: string;
  /** @example "SELF_CUSTODY" */
  custodyType: string;
  /** @example false */
  isDefault?: boolean;
  /** @example "ACTIVE" */
  status?: string;
}

export interface ControllerDistributionDetailListResponse {
  list?: ModelDistributionDetail[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerDistributionTaskDetailResponse {
  createdAt?: string;
  createdBy?: string;
  distributionType?: string;
  executionStatus?: ServiceDistributionExecutionStatus;
  payload?: object;
  reviewRecords?: ServiceReviewRecordListItem[];
  taskNo?: string;
}

export interface ControllerDistributionTaskListResponse {
  /** List 分发任务列表 */
  list?: ServiceDistributionTaskListItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerDistributionUnsignedTxResponse {
  /** @example "1000000000000000000" */
  amount?: string;
  safeTx?: ControllerSafeTxPayload;
  /** @example 1 */
  taskId?: number;
  /** @example "DIST20260320120000" */
  taskNo?: string;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  tokenAddress?: string;
  /** @example "BURN" */
  type?: string;
}

export interface ControllerErrorResponse {
  /** @example "AUTH_INVALID_CREDENTIALS" */
  code?: string;
  /** @example "invalid email or password" */
  message?: string;
}

export interface ControllerFetchTokenFromChainResponse {
  /** @example 18 */
  decimals?: number;
  /** @example "Test Token" */
  tokenName?: string;
  /** @example "TST" */
  tokenSymbol?: string;
  /** @example "1000000000000000000000000" */
  totalSupply?: string;
  /** @example ["查詢 totalSupply 失敗"] */
  warnings?: string[];
}

export interface ControllerFileUploadData {
  /** @example "20260312_a1b2c3d4e5f6g7h8.pdf" */
  fileKey?: string;
  /** @example 1048576 */
  fileSize?: number;
  /** @example "application/pdf" */
  fileType?: string;
  /** @example "/api/v1/files/20260312_a1b2c3d4e5f6g7h8.pdf/download" */
  fileUrl?: string;
  /** @example "审计报告.pdf" */
  originalName?: string;
}

export interface ControllerFileUploadResponse {
  /** @example "SUCCESS" */
  code?: string;
  data?: ControllerFileUploadData;
  /** @example "操作成功" */
  message?: string;
}

export interface ControllerForgotPasswordRequest {
  email: string;
}

export interface ControllerForgotPasswordResponse {
  delivery?: string;
  expiresIn?: number;
  sent?: boolean;
  verificationCode?: string;
}

export interface ControllerIDResponse {
  id?: number;
}

export interface ControllerLoginRequest {
  /** @example "admin@example.com" */
  email: string;
  /**
   * RSA加密后的密码
   * @example "Base64EncryptedString..."
   */
  encryptedPassword?: string;
  /**
   * 密钥ID
   * @example "abc123xyz"
   */
  keyId?: string;
  /**
   * 明文密码（向后兼容）
   * @example "MyPassword123"
   */
  password?: string;
}

export interface ControllerLoginResponse {
  accessToken?: string;
  expiresIn?: number;
  nextStep?: string;
  refreshToken?: string;
  tempToken?: string;
  user?: ControllerSwaggerUserDTO;
}

export interface ControllerLogoutResponse {
  /** @example true */
  loggedOut?: boolean;
}

export interface ControllerManagedRoleItem {
  id?: number;
  roleCode?: string;
  roleName?: string;
}

export interface ControllerManagedUserListItem {
  createdAt?: any;
  email?: string;
  fullName?: string;
  id?: number;
  lastLoginAt?: any;
  permissions?: string[];
  status?: string;
  userCode?: string;
  walletAddress?: string;
}

export interface ControllerPermissionDetailResponse {
  createdAt?: any;
  description?: string;
  id?: number;
  method?: string;
  module?: string;
  path?: string;
  permissionCode?: string;
  permissionName?: string;
  permissionType?: string;
  updatedAt?: any;
}

export interface ControllerPermissionItem {
  description?: string;
  id?: number;
  method?: string;
  module?: string;
  path?: string;
  permissionCode?: string;
  permissionName?: string;
  permissionType?: string;
}

export interface ControllerPermissionListResponse {
  list?: ControllerPermissionItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerProposalDetailResponse {
  approve_unsigned_tx?: ControllerSafeTxPayload;
  businessType?: string;
  createdAt?: string;
  decidedAt?: string;
  id?: number;
  initiatorName?: string;
  multisig_address?: string;
  proposalNo?: string;
  reject_unsigned_tx?: ControllerSafeTxPayload;
  reviewRecords?: ControllerReviewRecordListItem[];
  status?: string;
  taskPayload?: string;
}

export interface ControllerProposalListResponse {
  list?: ServiceProposalListItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerProposalReviewRequest {
  /** 审核意见：yes=通过，no=拒绝 */
  decision: "yes" | "no";
  /** 提案编号 */
  proposalNo: string;
  signature?: string;
}

export interface ControllerProposalReviewResponse {
  /** 提案编号 */
  proposalNo?: string;
  /** 当前 proposal 状态：PENDING/APPROVED/REJECTED */
  status?: string;
}

export interface ControllerPublicKeyResponse {
  /** @example "abc123..." */
  keyId?: string;
  /**
   * @example "-----BEGIN PUBLIC KEY-----
   * MIIB..."
   */
  publicKey?: string;
}

export interface ControllerReset2FAResponse {
  id?: number;
  reset?: boolean;
}

export interface ControllerResetPasswordRequest {
  /**
   * RSA加密后的新密码
   * @example "Base64EncryptedStr"
   */
  encryptedNewPassword?: string;
  /**
   * 密钥ID
   * @example "abc123xyz"
   */
  keyId?: string;
  /**
   * 明文密码（向后兼容）
   * @example "NewPassword123"
   */
  newPassword?: string;
}

export interface ControllerResetPasswordResponse {
  changed?: boolean;
}

export interface ControllerReviewRecordListItem {
  createdAt?: string;
  id?: number;
  signature?: string;
  status?: string;
  userId?: number;
  userName?: string;
}

export interface ControllerRoleDetailResponse {
  createdAt?: any;
  description?: string;
  id?: number;
  isSystem?: boolean;
  permissions?: ControllerPermissionItem[];
  roleCode?: string;
  roleName?: string;
  status?: string;
  updatedAt?: any;
}

export interface ControllerRoleListResponse {
  list?: ControllerManagedRoleItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerSafeTxPayload {
  baseGas?: string;
  data?: string;
  gasPrice?: string;
  gasToken?: string;
  nonce?: number;
  operation?: number;
  refundReceiver?: string;
  safeTxGas?: string;
  to?: string;
  value?: string;
}

export interface ControllerSetup2FAResponse {
  accountName?: string;
  issuer?: string;
  manualEntryKey?: string;
  qrCode?: string;
  secret?: string;
}

export interface ControllerSwaggerRoleDTO {
  id?: number;
  permissions?: string[];
  roleCode?: string;
  roleName?: string;
  status?: string;
}

export interface ControllerSwaggerUserDTO {
  email?: string;
  fullName?: string;
  id?: number;
  lastLoginAt?: any;
  multisigWallets?: ServiceMultisigWalletListItem[];
  mustChangePassword?: boolean;
  permissions?: string[];
  phone?: string;
  roles?: string[];
  status?: string;
  userCode?: string;
  walletAddress?: string;
}

export interface ControllerTaskQueueDetailResponse {
  page?: number;
  pageSize?: number;
  queue?: ModelDistributionQueue;
  total?: number;
  users?: ModelDistributionQueueUser[];
}

export interface ControllerTaskQueueListResponse {
  list?: ModelDistributionQueue[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerTokenDetailItem {
  auditReportUrl?: string;
  balance?: string;
  /** @example "11155111" */
  chainId?: string;
  contractAddress?: string;
  createdAt?: any;
  decimal?: number;
  id?: number;
  issuedSupply?: number;
  pendingAmount?: string;
  /** @example "ACTIVE" */
  status?:
    | "PENDING"
    | "ACTIVE"
    | "SUSPENDED"
    | "RESTRICTED"
    | "INACTIVE"
    | "DEPRECATED"
    | "BLACKLISTED"
    | "TESTING";
  tokenCode?: string;
  tokenName?: string;
  tokenSymbol?: string;
  /** @example "UTILITY" */
  tokenType?: "SECURITY" | "UTILITY";
  totalSupply?: string;
  updatedAt?: any;
}

export interface ControllerTokenDetailResponse {
  contracts?: ModelTokenContract[];
  operationRecords?: ControllerTokenOperationRecord[];
  token?: ControllerTokenDetailItem;
}

export interface ControllerTokenDistributionContractListResponse {
  list?: ModelTokenDistributionContract[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerTokenIssuanceTxResponse {
  amount?: string;
  multisigAddress?: string;
  safeTx?: ControllerSafeTxPayload;
  tokenAddress?: string;
  tokenId?: number;
  type?: string;
  walletAddress?: string;
}

export interface ControllerTokenListItem {
  auditReportUrl?: string;
  balance?: string;
  /** @example "11155111" */
  chainId?: string;
  contractAddress?: string;
  createdAt?: any;
  decimal?: number;
  id?: number;
  issuedSupply?: number;
  pendingAmount?: string;
  /** @example "ACTIVE" */
  status?:
    | "PENDING"
    | "ACTIVE"
    | "SUSPENDED"
    | "RESTRICTED"
    | "INACTIVE"
    | "DEPRECATED"
    | "BLACKLISTED"
    | "TESTING";
  tokenCode?: string;
  tokenName?: string;
  tokenSymbol?: string;
  /** @example "UTILITY" */
  tokenType?: "SECURITY" | "UTILITY";
  totalSupply?: string;
  updatedAt?: any;
}

export interface ControllerTokenListResponse {
  list?: ControllerTokenListItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerTokenListWithSummaryResponse {
  list?: ControllerTokenListItem[];
  page?: number;
  pageSize?: number;
  total?: number;
  /** @example "1000.5" */
  totalBalance?: string;
  /** @example "500.25" */
  totalPendingAmount?: string;
}

export interface ControllerTokenMultisigWalletBalancesResponse {
  list?: ServiceMultisigWalletBalance[];
}

export interface ControllerTokenOperationRecord {
  amount?: string;
  applicantName?: string;
  appliedAt?: any;
  orderId?: number;
  orderNo?: string;
  status?: string;
  txHash?: string;
  txUrl?: string;
  type?: string;
}

export interface ControllerTokenOrderCreatedResponse {
  amount?: string;
  approvalNo?: string;
  orderId?: number;
  orderNo?: string;
  status?: string;
  type?: string;
  walletAddress?: string;
}

export interface ControllerTwoFAStatusResponse {
  enabled?: boolean;
  enabledAt?: string;
  lastUsedAt?: string;
  status?: string;
}

export interface ControllerUpdatePermissionRequest {
  /** @example "更新的描述" */
  description?: string;
  /** @example "POST" */
  method?: string;
  /** @example "iam" */
  module?: string;
  /** @example "/api/v1/custom" */
  path?: string;
  /** @example "更新的權限名稱" */
  permissionName?: string;
  /** @example "API" */
  permissionType?: string;
}

export interface ControllerUpdateRolePermissionsRequest {
  /** @example [1,2,3] */
  permissionIds: number[];
}

export interface ControllerUpdateRoleRequest {
  /** @example "更新的描述" */
  description?: string;
  /** @example "更新的角色名稱" */
  roleName?: string;
  /** @example "ACTIVE" */
  status?: string;
}

export interface ControllerUpdateTokenRequest {
  auditReportUrl?: string;
  /** @example "137" */
  chainId?: string;
  contractAddress?: string;
  decimals?: number;
  issuerAccountId?: number;
  /** @example "0x1234567890abcdef1234567890abcdef12345678" */
  multisigWalletAddress?: string;
  /** @example "PENDING" */
  status?:
    | "PENDING"
    | "ACTIVE"
    | "SUSPENDED"
    | "RESTRICTED"
    | "INACTIVE"
    | "DEPRECATED"
    | "BLACKLISTED"
    | "TESTING";
  tokenName?: string;
  tokenStandard?: string;
  tokenSymbol?: string;
  /** @example "UTILITY" */
  tokenType?: "SECURITY" | "UTILITY";
  totalSupply?: number;
}

export interface ControllerUpdateUserRolesRequest {
  /** @example ["TOKEN_MANAGER"] */
  roleCodes?: ("SUPER_ADMIN" | "TOKEN_MANAGER" | "ASSET_MANAGER")[];
  /** @example [4,5] */
  roleIds?: number[];
}

export interface ControllerUpdateUserStatusRequest {
  /** @example "DISABLED" */
  status: "ACTIVE" | "DISABLED";
}

export interface ControllerUserDetailResponse {
  createdAt?: any;
  email?: string;
  failedLoginCount?: number;
  fullName?: string;
  id?: number;
  lastLoginAt?: any;
  lastLoginIp?: string;
  lockedUntil?: any;
  mustChangePassword?: boolean;
  passwordChangedAt?: any;
  permissions?: string[];
  roles?: ControllerSwaggerRoleDTO[];
  status?: string;
  updatedAt?: any;
  userCode?: string;
  walletAddress?: string;
}

export interface ControllerUserListResponse {
  list?: ControllerManagedUserListItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ControllerUserRolesResponse {
  id?: number;
  roleCodes?: string[];
  roleIds?: number[];
}

export interface ControllerUserStatusResponse {
  id?: number;
  status?: string;
}

export interface ControllerVerify2FARequest {
  code: string;
}

export interface ControllerVerifyResetCodeRequest {
  email: string;
  verificationCode: string;
}

export interface ControllerVerifyResetCodeResponse {
  expiresIn?: number;
  resetToken?: string;
  verified?: boolean;
}

export interface ControllerVestingDetail {
  /**
   * 锁仓总额（distribution_details.amount）
   * @example "10000.5"
   */
  amount?: string;
  /**
   * 链 ID（distribution_tasks.chain_id）
   * @example "56"
   */
  chainId?: string;
  /**
   * 分发合约地址（distribution_tasks.contract_address）
   * @example "0x1234567890abcdef1234567890abcdef12345678"
   */
  contractAddress?: string;
  /**
   * 锁仓详情 ID（distribution_details.id）
   * @example 12345
   */
  detailId?: number;
  /**
   * 已赎回数量（distribution_details.distributed_amount）
   * @example "2500.125"
   */
  distributedAmount?: string;
  /**
   * 锁仓到期时间（计算：StartTime + UnlockPeriodDays × UnlockTimes 天）
   * @example "2026-05-14T00:00:00Z"
   */
  endTime?: string;
  /**
   * Merkle 证明（distribution_details.proofs，用于链上赎回验证）
   * @example ["[\"0x1a2b...\"","\"0x3c4d...\"]"]
   */
  proofs?: string[];
  /**
   * 锁仓批次名称（distribution_tasks.queue_name）
   * @example "Seed Round Vesting - Q1 2026"
   */
  queueName?: string;
  /**
   * 锁仓开始时间（distribution_tasks.start_time，ISO 8601 格式）
   * @example "2026-01-15T00:00:00Z"
   */
  startTime?: string;
  /**
   * 状态：1=未执行（未赎回），2=已执行（完全赎回），3=部分执行（部分赎回）
   * @example 3
   */
  status?: 1 | 2 | 3;
  /**
   * 任务 ID（distribution_tasks.id）
   * @example 789
   */
  taskId?: number;
  /**
   * 任务编号（distribution_tasks.task_no）
   * @example "DIST20260115001"
   */
  taskNo?: string;
  /**
   * 代币合约地址（distribution_tasks.token_address）
   * @example "0xabcd1234..."
   */
  tokenAddress?: string;
  /**
   * 代币符号（distribution_tasks.token_symbol）
   * @example "XKONG"
   */
  tokenSymbol?: string;
  /**
   * 总锁仓天数（计算：UnlockPeriodDays × UnlockTimes）
   * @example 120
   */
  totalLockDays?: number;
  /**
   * 分发交易哈希（distribution_tasks.tx_hash）
   * @example "0xabcd1234567890..."
   */
  txHash?: string;
  /**
   * 解锁周期天数（distribution_tasks.unlock_period_days）
   * @example 30
   */
  unlockPeriodDays?: number;
  /**
   * 总解锁次数（distribution_tasks.unlock_times）
   * @example 4
   */
  unlockTimes?: number;
  /**
   * 钱包地址（distribution_details.wallet_address）
   * @example "0x1234..."
   */
  walletAddress?: string;
}

export interface ControllerVestingDetailResponse {
  /** @example 200 */
  code?: number;
  data?: ControllerVestingDetail;
  /** @example "success" */
  message?: string;
}

export interface ControllerVestingOverview {
  /**
   * 已分发金额（SUM(distribution_details.distributed_amount)）
   * @example "1500.5"
   */
  distributedAmount?: string;
  /**
   * 锁定中数量（totalAmount - unlockedAmount）
   * @example "12500.375"
   */
  lockedAmount?: string;
  /**
   * 代币合约地址（distribution_tasks.token_address）
   * @example "0xabcd1234..."
   */
  tokenAddress?: string;
  /**
   * 代币符号（distribution_tasks.token_symbol）
   * @example "XKONG"
   */
  tokenSymbol?: string;
  /**
   * 锁仓总量（SUM(distribution_details.amount)）
   * @example "15000.5"
   */
  totalAmount?: string;
  /**
   * 已解锁数量（实时计算：(总量/总次数)×已解锁次数）
   * @example "2500.125"
   */
  unlockedAmount?: string;
}

export interface ControllerVestingOverviewResponse {
  /** @example 200 */
  code?: number;
  data?: ControllerVestingOverview;
  /** @example "success" */
  message?: string;
}

export interface ControllerVestingRecord {
  /**
   * 锁仓总额（distribution_details.amount）
   * @example "10000.5"
   */
  amount?: string;
  /**
   * 分发合约地址（distribution_tasks.contract_address）
   * @example "0x1234567890abcdef1234567890abcdef12345678"
   */
  contractAddress?: string;
  /**
   * 锁仓详情 ID（distribution_details.id）
   * @example 12345
   */
  detailId?: number;
  /**
   * 锁仓批次名称（distribution_tasks.queue_name）
   * @example "Seed Round Vesting - Q1 2026"
   */
  queueName?: string;
  /**
   * 锁仓开始时间（distribution_tasks.start_time，ISO 8601 格式）
   * @example "2026-01-15T00:00:00Z"
   */
  startTime?: string;
  /**
   * 状态：1=未执行（未赎回），2=已执行（完全赎回），3=部分执行（部分赎回）
   * @example 3
   */
  status?: 1 | 2 | 3;
  /**
   * 任务 ID（distribution_tasks.id）
   * @example 789
   */
  taskId?: number;
  /**
   * 代币合约地址（distribution_tasks.token_address）
   * @example "0xabcd1234..."
   */
  tokenAddress?: string;
  /**
   * 代币符号（distribution_tasks.token_symbol）
   * @example "XKONG"
   */
  tokenSymbol?: string;
  /**
   * 总锁仓天数（计算：unlock_period_days × unlock_times）
   * @example 120
   */
  totalLockDays?: number;
}

export interface ControllerVestingRecordListData {
  list?: ControllerVestingRecord[];
  /** @example 1 */
  page?: number;
  /** @example 20 */
  pageSize?: number;
  /** @example 100 */
  total?: number;
}

export interface ControllerVestingRecordListResponse {
  /** @example 200 */
  code?: number;
  data?: ControllerVestingRecordListData;
  /** @example "success" */
  message?: string;
}

export interface ControllerWalletAddressListResponse {
  list?: ModelWalletAddress[];
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "/api/v1",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title 资产管理后台 API
 * @version 1.0
 * @baseUrl /api/v1
 * @contact
 *
 * 基于 Gin + PostgreSQL 的资产管理后台服务。需要鉴权的接口在 Swagger 中可直接填写原始 Token，或使用 `Bearer <token>` 格式。
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  accounts = {
    /**
     * @description 分页查询账户列表
     *
     * @tags Accounts
     * @name AccountsList
     * @summary 查询账户列表
     * @request GET:/accounts
     * @secure
     */
    accountsList: (
      query?: {
        /** 关键字 */
        keyword?: string;
        /**
         * 状态
         * @example "ACTIVE"
         */
        status?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerAccountListResponse, ControllerErrorResponse>({
        path: `/accounts`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建一条账户记录（asset_accounts），accountCode 由系统生成
     *
     * @tags Accounts
     * @name AccountsCreate
     * @summary 创建账户
     * @request POST:/accounts
     * @secure
     */
    accountsCreate: (
      request: ControllerCreateAccountRequest,
      params: RequestParams = {},
    ) =>
      this.request<ModelAssetAccount, ControllerErrorResponse>({
        path: `/accounts`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据账户钱包地址获取转账操作记录（token_orders.type=TRANSFER），支持分页
     *
     * @tags Accounts
     * @name TransfersList
     * @summary 获取账户转账执行记录
     * @request GET:/accounts/{id}/transfers
     * @secure
     */
    transfersList: (
      id: number,
      query: {
        /** 钱包地址（必须已在该账户的 wallet-addresses 中） */
        walletAddress: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerAssetTransferRecordListResponse,
        ControllerErrorResponse
      >({
        path: `/accounts/${id}/transfers`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据账户ID查询钱包地址列表
     *
     * @tags Accounts
     * @name WalletAddressesList
     * @summary 查询钱包地址列表
     * @request GET:/accounts/{id}/wallet-addresses
     * @secure
     */
    walletAddressesList: (id: number, params: RequestParams = {}) =>
      this.request<
        ControllerWalletAddressListResponse,
        ControllerErrorResponse
      >({
        path: `/accounts/${id}/wallet-addresses`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建一条钱包地址记录（wallet_addresses），accountId 从路径参数获取
     *
     * @tags Accounts
     * @name WalletAddressesCreate
     * @summary 创建钱包地址
     * @request POST:/accounts/{id}/wallet-addresses
     * @secure
     */
    walletAddressesCreate: (
      id: number,
      request: ControllerCreateWalletAddressRequest,
      params: RequestParams = {},
    ) =>
      this.request<ModelWalletAddress, ControllerErrorResponse>({
        path: `/accounts/${id}/wallet-addresses`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
  assetTransfers = {
    /**
     * @description 根据钱包地址获取转账操作记录（token_orders.type=TRANSFER），支持分页；chainId 可选
     *
     * @tags Assets
     * @name AssetTransfersList
     * @summary 获取转账执行记录
     * @request GET:/asset-transfers
     * @secure
     */
    assetTransfersList: (
      query: {
        /** 钱包地址 */
        walletAddress: string;
        /**
         * 链 chainId（不传则按 multisigWalletAddress 维度查询）
         * @example "1"
         */
        chainId?: string;
        /**
         * 开始时间（AppliedAt/createdAt）
         * @example ""2026-03-19 10:00:00""
         */
        startTime?: string;
        /**
         * 结束时间（AppliedAt/createdAt）
         * @example ""2026-03-20 10:00:00""
         */
        endTime?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerAssetTransferRecordListResponse,
        ControllerErrorResponse
      >({
        path: `/asset-transfers`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),
  };
  auth = {
    /**
     * @description 验证TOTP码并激活2FA，成功后返回正式Token
     *
     * @tags Auth
     * @name 2FaConfirmCreate
     * @summary 确认2FA绑定
     * @request POST:/auth/2fa/confirm
     * @secure
     */
    "2FaConfirmCreate": (
      request: ControllerVerify2FARequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerLoginResponse, ControllerErrorResponse>({
        path: `/auth/2fa/confirm`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 生成TOTP密钥和二维码供用户绑定
     *
     * @tags Auth
     * @name 2FaSetupCreate
     * @summary 设置2FA
     * @request POST:/auth/2fa/setup
     * @secure
     */
    "2FaSetupCreate": (params: RequestParams = {}) =>
      this.request<ControllerSetup2FAResponse, ControllerErrorResponse>({
        path: `/auth/2fa/setup`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 查询当前用户的2FA启用状态
     *
     * @tags Auth
     * @name 2FaStatusList
     * @summary 获取2FA状态
     * @request GET:/auth/2fa/status
     * @secure
     */
    "2FaStatusList": (params: RequestParams = {}) =>
      this.request<ControllerTwoFAStatusResponse, ControllerErrorResponse>({
        path: `/auth/2fa/status`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 验证TOTP码，成功后返回正式Token
     *
     * @tags Auth
     * @name 2FaVerifyCreate
     * @summary 验证2FA
     * @request POST:/auth/2fa/verify
     * @secure
     */
    "2FaVerifyCreate": (
      request: ControllerVerify2FARequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerLoginResponse, ControllerErrorResponse>({
        path: `/auth/2fa/verify`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 修改当前用户密码并清除首次登录标记（首次登录时使用TempToken认证）
     *
     * @tags Auth
     * @name ChangePasswordCreate
     * @summary 修改密码
     * @request POST:/auth/change-password
     * @secure
     */
    changePasswordCreate: (
      request: ControllerChangePasswordRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerChangePasswordResponse, ControllerErrorResponse>({
        path: `/auth/change-password`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 向用户邮箱发送重置密码验证码
     *
     * @tags Auth
     * @name ForgotPasswordCreate
     * @summary 忘记密码
     * @request POST:/auth/forgot-password
     */
    forgotPasswordCreate: (
      request: ControllerForgotPasswordRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerForgotPasswordResponse, ControllerErrorResponse>({
        path: `/auth/forgot-password`,
        method: "POST",
        body: request,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 使用邮箱和密码登录系统
     *
     * @tags Auth
     * @name LoginCreate
     * @summary 用户登录
     * @request POST:/auth/login
     */
    loginCreate: (
      request: ControllerLoginRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerLoginResponse, ControllerErrorResponse>({
        path: `/auth/login`,
        method: "POST",
        body: request,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 退出当前会话
     *
     * @tags Auth
     * @name LogoutCreate
     * @summary 退出登录
     * @request POST:/auth/logout
     * @secure
     */
    logoutCreate: (params: RequestParams = {}) =>
      this.request<ControllerLogoutResponse, ControllerErrorResponse>({
        path: `/auth/logout`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 获取当前已认证用户资料
     *
     * @tags Auth
     * @name GetAuth
     * @summary 当前用户信息
     * @request GET:/auth/me
     * @secure
     */
    getAuth: (params: RequestParams = {}) =>
      this.request<ControllerSwaggerUserDTO, ControllerErrorResponse>({
        path: `/auth/me`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 获取用于加密密码的RSA公钥
     *
     * @tags Auth
     * @name PublicKeyList
     * @summary 获取密码加密公钥
     * @request GET:/auth/public-key
     */
    publicKeyList: (params: RequestParams = {}) =>
      this.request<ControllerPublicKeyResponse, any>({
        path: `/auth/public-key`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description 使用临时token重置密码（需先调用 verify-reset-code 获取 resetToken）
     *
     * @tags Auth
     * @name ResetPasswordCreate
     * @summary 重置密码
     * @request POST:/auth/reset-password
     * @secure
     */
    resetPasswordCreate: (
      request: ControllerResetPasswordRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerResetPasswordResponse, ControllerErrorResponse>({
        path: `/auth/reset-password`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 首次登录时修改密码（使用TempToken认证）
     *
     * @tags Auth
     * @name TempChangePasswordCreate
     * @summary 首次登录修改密码
     * @request POST:/auth/temp/change-password
     * @secure
     */
    tempChangePasswordCreate: (
      request: ControllerChangePasswordRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerChangePasswordResponse, ControllerErrorResponse>({
        path: `/auth/temp/change-password`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 验证邮箱验证码，验证成功后返回临时token用于重置密码
     *
     * @tags Auth
     * @name VerifyResetCodeCreate
     * @summary 验证重置密码验证码
     * @request POST:/auth/verify-reset-code
     */
    verifyResetCodeCreate: (
      request: ControllerVerifyResetCodeRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerVerifyResetCodeResponse, ControllerErrorResponse>({
        path: `/auth/verify-reset-code`,
        method: "POST",
        body: request,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
  chains = {
    /**
     * @description 分页查询链列表
     *
     * @tags Others
     * @name ChainsList
     * @summary 查询链列表
     * @request GET:/chains
     * @secure
     */
    chainsList: (
      query?: {
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerChainListResponse, ControllerErrorResponse>({
        path: `/chains`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 新增一条链信息（chain_infos）
     *
     * @tags Others
     * @name ChainsCreate
     * @summary 新增链
     * @request POST:/chains
     * @secure
     */
    chainsCreate: (
      request: ControllerCreateChainRequest,
      params: RequestParams = {},
    ) =>
      this.request<ModelChainInfo, ControllerErrorResponse>({
        path: `/chains`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据 chainId 查询该链的代币列表，并通过 ERC20 balanceOf 查询 walletAddress 的余额。返回结果包含所有代币的 balance 和 pendingAmount 总和
     *
     * @tags Assets
     * @name TokensList
     * @summary 按链查询代币列表
     * @request GET:/chains/{chainId}/tokens
     * @secure
     */
    tokensList: (
      chainId: string,
      query: {
        /**
         * 查询余额的钱包地址
         * @example "0x1234567890abcdef1234567890abcdef12345678"
         */
        walletAddress: string;
        /** 关键字 */
        keyword?: string;
        /** 状态 */
        status?:
          | "PENDING"
          | "ACTIVE"
          | "SUSPENDED"
          | "RESTRICTED"
          | "INACTIVE"
          | "DEPRECATED"
          | "BLACKLISTED"
          | "TESTING";
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerTokenListWithSummaryResponse,
        ControllerErrorResponse
      >({
        path: `/chains/${chainId}/tokens`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),
  };
  contacts = {
    /**
     * @description 返回资产类型（多签钱包 multisig_wallets）与分发类型（distribution_contracts）的名称、链、地址信息
     *
     * @tags Assets
     * @name ContactsList
     * @summary 查询 contacts 列表
     * @request GET:/contacts
     * @secure
     */
    contactsList: (params: RequestParams = {}) =>
      this.request<ControllerContactsResponse, ControllerErrorResponse>({
        path: `/contacts`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),
  };
  distributions = {
    /**
     * @description 分页查询分发任务列表
     *
     * @tags Assets
     * @name DistributionsList
     * @summary 获取分发任务列表
     * @request GET:/distributions
     * @secure
     */
    distributionsList: (
      query?: {
        /**
         * 开始时间（发起时间/createdAt）
         * @example ""2026-03-19 10:00:00""
         */
        startTime?: string;
        /**
         * 结束时间（发起时间/createdAt）
         * @example ""2026-03-20 10:00:00""
         */
        endTime?: string;
        /**
         * 分发合约地址
         * @example ""0x1234567890123456789012345678901234567890""
         */
        contractAddress?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerDistributionTaskListResponse,
        ControllerErrorResponse
      >({
        path: `/distributions`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 更新分发任务，并创建审批。先获取分发任务未签名交易，用户使用metamask签名后，再提交资产分发任务。
     *
     * @tags Assets
     * @name DistributionsCreate
     * @summary 提交资产分发任务
     * @request POST:/distributions
     * @secure
     */
    distributionsCreate: (
      request: ControllerCreateDistributionRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerCreateDistributionResponse,
        ControllerErrorResponse
      >({
        path: `/distributions`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 分页查询代币分发合约列表
     *
     * @tags Others
     * @name ContractsList
     * @summary 查询代币分发合约列表
     * @request GET:/distributions/contracts
     * @secure
     */
    contractsList: (
      query?: {
        /**
         * 链 chainId
         * @example "1"
         */
        chainId?: string;
        /**
         * 代币合约地址
         * @example "0x1234567890abcdef1234567890abcdef12345678"
         */
        tokenContractAddress?: string;
        /**
         * 合约类型
         * @example "DISTRIBUTOR"
         */
        contractType?: string;
        /**
         * 状态
         * @example "ACTIVE"
         */
        status?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerTokenDistributionContractListResponse,
        ControllerErrorResponse
      >({
        path: `/distributions/contracts`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建代币分发合约记录
     *
     * @tags Others
     * @name ContractsCreate
     * @summary 创建代币分发合约
     * @request POST:/distributions/contracts
     * @secure
     */
    contractsCreate: (
      request: ControllerCreateTokenDistributionContractRequest,
      params: RequestParams = {},
    ) =>
      this.request<ModelTokenDistributionContract, ControllerErrorResponse>({
        path: `/distributions/contracts`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据 targetType=queue|user 获取/创建分发任务，构造unsigned tx 返回前端，并将队列任务转换成分发任务
     *
     * @tags Assets
     * @name UnsignedTxCreate
     * @summary 获取分发任务未签名交易，用于metamask签名
     * @request POST:/distributions/unsigned-tx
     * @secure
     */
    unsignedTxCreate: (
      request: ControllerCreateDistributionUnsignedTxRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerDistributionUnsignedTxResponse,
        ControllerErrorResponse
      >({
        path: `/distributions/unsigned-tx`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 资产管理页面中，获取分发任务详情
     *
     * @tags Others
     * @name DistributionsDetail
     * @summary 分发任务详情
     * @request GET:/distributions/{id}
     * @secure
     */
    distributionsDetail: (id: number, params: RequestParams = {}) =>
      this.request<
        ControllerDistributionTaskDetailResponse,
        ControllerErrorResponse
      >({
        path: `/distributions/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 分页查询分发明细列表
     *
     * @tags Others
     * @name DetailsList
     * @summary 分发明细列表
     * @request GET:/distributions/{id}/details
     * @secure
     */
    detailsList: (
      id: number,
      query?: {
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerDistributionDetailListResponse,
        ControllerErrorResponse
      >({
        path: `/distributions/${id}/details`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 導出分發任務詳情和所有用戶明細為 Excel 文件（兩個工作表）
     *
     * @tags Assets
     * @name ExportList
     * @summary 導出分發任務為 Excel
     * @request GET:/distributions/{id}/export
     * @secure
     */
    exportList: (id: number, params: RequestParams = {}) =>
      this.request<File, ControllerErrorResponse>({
        path: `/distributions/${id}/export`,
        method: "GET",
        secure: true,
        ...params,
      }),
  };
  files = {
    /**
     * @description 上传文件到存储（支持本地存储或腾讯云COS）
     *
     * @tags Tokens
     * @name UploadCreate
     * @summary 上传文件
     * @request POST:/files/upload
     * @secure
     */
    uploadCreate: (
      data: {
        /**
         * 要上传的文件
         * @format binary
         */
        file: File;
        /** 业务类型: audit_report=审计报告, import_file=导入文件 */
        businessType?: "audit_report" | "import_file";
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerFileUploadResponse, ControllerErrorResponse>({
        path: `/files/upload`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * @description 下载或在线预览上传的文件（如果使用COS存储会重定向到COS URL）
     *
     * @tags Tokens
     * @name DownloadList
     * @summary 下载文件
     * @request GET:/files/{fileKey}/download
     * @secure
     */
    downloadList: (fileKey: string, params: RequestParams = {}) =>
      this.request<File, void | ControllerErrorResponse>({
        path: `/files/${fileKey}/download`,
        method: "GET",
        secure: true,
        ...params,
      }),
  };
  multisigWallets = {
    /**
     * @description 分页查询多签钱包列表，按创建时间升序，返回钱包名称、地址、网络、阈值、控制合约数量等
     *
     * @tags Multisig
     * @name MultisigWalletsList
     * @summary 多签钱包列表
     * @request GET:/multisig-wallets
     * @secure
     */
    multisigWalletsList: (
      query?: {
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<Record<string, any>, ControllerErrorResponse>({
        path: `/multisig-wallets`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据 ID 获取多签钱包详情，含基础信息、成员列表、控制合约列表
     *
     * @tags Multisig
     * @name MultisigWalletsDetail
     * @summary 多签钱包详情
     * @request GET:/multisig-wallets/{id}
     * @secure
     */
    multisigWalletsDetail: (id: number, params: RequestParams = {}) =>
      this.request<ServiceMultisigWalletDetail, ControllerErrorResponse>({
        path: `/multisig-wallets/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),
  };
  permissions = {
    /**
     * @description 分页查询系统权限列表
     *
     * @tags Permissions
     * @name PermissionsList
     * @summary 查询权限列表
     * @request GET:/permissions
     * @secure
     */
    permissionsList: (
      query?: {
        /**
         * 模块筛选
         * @example ""iam""
         */
        module?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerPermissionListResponse, ControllerErrorResponse>({
        path: `/permissions`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建新权限
     *
     * @tags Permissions
     * @name PermissionsCreate
     * @summary 创建权限
     * @request POST:/permissions
     * @secure
     */
    permissionsCreate: (
      request: ControllerCreatePermissionRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerPermissionDetailResponse, ControllerErrorResponse>(
        {
          path: `/permissions`,
          method: "POST",
          body: request,
          secure: true,
          type: ContentType.Json,
          format: "json",
          ...params,
        },
      ),

    /**
     * @description 根据 ID 获取权限详情
     *
     * @tags Permissions
     * @name PermissionsDetail
     * @summary 查询权限详情
     * @request GET:/permissions/{id}
     * @secure
     */
    permissionsDetail: (id: number, params: RequestParams = {}) =>
      this.request<ControllerPermissionDetailResponse, ControllerErrorResponse>(
        {
          path: `/permissions/${id}`,
          method: "GET",
          secure: true,
          format: "json",
          ...params,
        },
      ),

    /**
     * @description 更新指定权限信息
     *
     * @tags Permissions
     * @name PermissionsUpdate
     * @summary 更新权限
     * @request PUT:/permissions/{id}
     * @secure
     */
    permissionsUpdate: (
      id: number,
      request: ControllerUpdatePermissionRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerPermissionDetailResponse, ControllerErrorResponse>(
        {
          path: `/permissions/${id}`,
          method: "PUT",
          body: request,
          secure: true,
          type: ContentType.Json,
          format: "json",
          ...params,
        },
      ),

    /**
     * @description 删除指定权限
     *
     * @tags Permissions
     * @name PermissionsDelete
     * @summary 删除权限
     * @request DELETE:/permissions/{id}
     * @secure
     */
    permissionsDelete: (id: number, params: RequestParams = {}) =>
      this.request<Record<string, any>, ControllerErrorResponse>({
        path: `/permissions/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),
  };
  proposals = {
    /**
     * @description 分页查询审核记录列表。必传 tab（待审核/流转中/已结束），按当前登录用户在 proposal_review_records 中的记录筛选 proposals；可选“我发起的”、任务ID、类型、时间范围
     *
     * @tags Proposals
     * @name ProposalsList
     * @summary 审核记录列表
     * @request GET:/proposals
     * @secure
     */
    proposalsList: (
      query: {
        /** 页签：pending=待审核，in_progress=流转中，completed=已结束 */
        tab: string;
        /**
         * 只看我发起的
         * @default false
         */
        mine?: boolean;
        /** 任务ID（模糊匹配） */
        proposalNo?: string;
        /** 业务类型 */
        businessType?: string;
        /** 开始日期，格式 yyyy-MM-dd */
        startDate?: string;
        /** 结束日期，格式 yyyy-MM-dd（含当日） */
        endDate?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerProposalListResponse, ControllerErrorResponse>({
        path: `/proposals`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建一条 proposals 记录，并根据多签钱包成员生成对应的 proposal_review_records；发起人本人的记录会写入签名并标记为 APPROVED
     *
     * @tags Proposals
     * @name ProposalsCreate
     * @summary 创建审核提案
     * @request POST:/proposals
     * @secure
     */
    proposalsCreate: (
      request: ControllerAddProposalRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerAddProposalResponse, ControllerErrorResponse>({
        path: `/proposals`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据 proposalNo 和当前用户对提案进行通过/拒绝审核；已审核过的记录不允许重复审核
     *
     * @tags Proposals
     * @name ReviewCreate
     * @summary 提案审核
     * @request POST:/proposals/review
     * @secure
     */
    reviewCreate: (
      request: ControllerProposalReviewRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerProposalReviewResponse, ControllerErrorResponse>({
        path: `/proposals/review`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据 proposal ID 查询审核详情，包括基本信息、任务信息 payload 以及审核记录
     *
     * @tags Proposals
     * @name ProposalsDetail
     * @summary 审核详情
     * @request GET:/proposals/{id}
     * @secure
     */
    proposalsDetail: (id: number, params: RequestParams = {}) =>
      this.request<ControllerProposalDetailResponse, ControllerErrorResponse>({
        path: `/proposals/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),
  };
  roles = {
    /**
     * @description 分页查询系统角色列表
     *
     * @tags Roles
     * @name RolesList
     * @summary 查询角色列表
     * @request GET:/roles
     * @secure
     */
    rolesList: (
      query?: {
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerRoleListResponse, ControllerErrorResponse>({
        path: `/roles`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建新角色
     *
     * @tags Roles
     * @name RolesCreate
     * @summary 创建角色
     * @request POST:/roles
     * @secure
     */
    rolesCreate: (
      request: ControllerCreateRoleRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerRoleDetailResponse, ControllerErrorResponse>({
        path: `/roles`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据 ID 获取角色详情（包含权限列表）
     *
     * @tags Roles
     * @name RolesDetail
     * @summary 查询角色详情
     * @request GET:/roles/{id}
     * @secure
     */
    rolesDetail: (id: number, params: RequestParams = {}) =>
      this.request<ControllerRoleDetailResponse, ControllerErrorResponse>({
        path: `/roles/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 更新指定角色信息
     *
     * @tags Roles
     * @name RolesUpdate
     * @summary 更新角色
     * @request PUT:/roles/{id}
     * @secure
     */
    rolesUpdate: (
      id: number,
      request: ControllerUpdateRoleRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerRoleDetailResponse, ControllerErrorResponse>({
        path: `/roles/${id}`,
        method: "PUT",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 删除指定角色（系统角色不允许删除）
     *
     * @tags Roles
     * @name RolesDelete
     * @summary 删除角色
     * @request DELETE:/roles/{id}
     * @secure
     */
    rolesDelete: (id: number, params: RequestParams = {}) =>
      this.request<Record<string, any>, ControllerErrorResponse>({
        path: `/roles/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 更新指定角色的权限列表
     *
     * @tags Roles
     * @name PermissionsUpdate
     * @summary 更新角色权限
     * @request PUT:/roles/{id}/permissions
     * @secure
     */
    permissionsUpdate: (
      id: number,
      request: ControllerUpdateRolePermissionsRequest,
      params: RequestParams = {},
    ) =>
      this.request<Record<string, any>, ControllerErrorResponse>({
        path: `/roles/${id}/permissions`,
        method: "PUT",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
  taskQueues = {
    /**
     * @description 分页查询可用任务队列列表（status=1）
     *
     * @tags XKong-Distributions
     * @name TaskQueuesList
     * @summary 获取可用任务队列列表
     * @request GET:/task-queues
     * @secure
     */
    taskQueuesList: (
      query?: {
        /**
         * 代币地址
         * @example ""0x1234567890123456789012345678901234567890""
         */
        tokenAddress?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerTaskQueueListResponse, ControllerErrorResponse>({
        path: `/task-queues`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建任务队列，并可选写入队列用户明细
     *
     * @tags XKong-Distributions
     * @name TaskQueuesCreate
     * @summary 创建任务队列（测试用）
     * @request POST:/task-queues
     * @secure
     */
    taskQueuesCreate: (
      request: ControllerCreateTaskQueueRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerCreateTaskQueueResponse, ControllerErrorResponse>({
        path: `/task-queues`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 获取队列详情，并分页返回队列用户明细
     *
     * @tags XKong-Distributions
     * @name TaskQueuesDetail
     * @summary 获取队列详情（含用户列表）
     * @request GET:/task-queues/{id}
     * @secure
     */
    taskQueuesDetail: (
      id: number,
      query?: {
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerTaskQueueDetailResponse, ControllerErrorResponse>({
        path: `/task-queues/${id}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 導出隊列詳情和所有用戶明細為 Excel 文件（兩個工作表）
     *
     * @tags XKong-Distributions
     * @name ExportList
     * @summary 導出任務隊列為 Excel
     * @request GET:/task-queues/{id}/export
     * @secure
     */
    exportList: (id: number, params: RequestParams = {}) =>
      this.request<File, ControllerErrorResponse>({
        path: `/task-queues/${id}/export`,
        method: "GET",
        secure: true,
        ...params,
      }),
  };
  tokens = {
    /**
     * @description 查询代币列表
     *
     * @tags Tokens
     * @name TokensList
     * @summary 查询代币列表
     * @request GET:/tokens
     * @secure
     */
    tokensList: (
      query?: {
        /** 关键字 */
        keyword?: string;
        /** 状态 */
        status?:
          | "PENDING"
          | "ACTIVE"
          | "SUSPENDED"
          | "RESTRICTED"
          | "INACTIVE"
          | "DEPRECATED"
          | "BLACKLISTED"
          | "TESTING";
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerTokenListResponse, ControllerErrorResponse>({
        path: `/tokens`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建代币基础信息。tokenType 仅支持 SECURITY(证券型代币) 和 UTILITY(功能型代币)
     *
     * @tags Tokens
     * @name TokensCreate
     * @summary 创建代币
     * @request POST:/tokens
     * @secure
     */
    tokensCreate: (
      request: ControllerCreateTokenRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerTokenDetailItem, ControllerErrorResponse>({
        path: `/tokens`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据多签钱包地址构造一个空的 SafeTransaction（用于审批流程）。如果不传 multisigAddress 参数，则根据当前用户钱包地址自动获取
     *
     * @tags Tokens
     * @name EmptyUnsignedTxList
     * @summary 获取空的 EmptyUnsignedTx
     * @request GET:/tokens/empty-unsigned-tx
     * @secure
     */
    emptyUnsignedTxList: (
      query?: {
        /** 多签钱包地址（可选，不传则自动获取用户的多签钱包） */
        multisigAddress?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerTokenIssuanceTxResponse, ControllerErrorResponse>({
        path: `/tokens/empty-unsigned-tx`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 通过合约地址从区块链上查询 ERC20 代币的 name、symbol、decimals、totalSupply 信息。如果未提供 chainId，将使用配置文件中的默认链 ID
     *
     * @tags Tokens
     * @name FetchFromChainList
     * @summary 从链上获取代币信息
     * @request GET:/tokens/fetch-from-chain
     * @secure
     */
    fetchFromChainList: (
      query: {
        /** 链 ID（可选，不提供时使用配置默认值） */
        chainId?: string;
        /** 代币合约地址 */
        contractAddress: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerFetchTokenFromChainResponse,
        ControllerErrorResponse
      >({
        path: `/tokens/fetch-from-chain`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据 ID 获取代币详情
     *
     * @tags Tokens
     * @name TokensDetail
     * @summary 查询代币详情
     * @request GET:/tokens/{id}
     * @secure
     */
    tokensDetail: (id: number, params: RequestParams = {}) =>
      this.request<ControllerTokenDetailResponse, ControllerErrorResponse>({
        path: `/tokens/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 更新代币基础信息。tokenType 仅支持 SECURITY(证券型代币) 和 UTILITY(功能型代币)
     *
     * @tags Others
     * @name TokensUpdate
     * @summary 更新代币
     * @request PUT:/tokens/{id}
     * @secure
     */
    tokensUpdate: (
      id: number,
      request: ControllerUpdateTokenRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerIDResponse, ControllerErrorResponse>({
        path: `/tokens/${id}`,
        method: "PUT",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 根据代币ID和当前用户的钱包地址，查询用户所在多签钱包的该代币余额
     *
     * @tags Tokens
     * @name MultisigWalletBalancesList
     * @summary 查询用户多签钱包的代币余额
     * @request GET:/tokens/{id}/multisig-wallet-balances
     * @secure
     */
    multisigWalletBalancesList: (id: number, params: RequestParams = {}) =>
      this.request<
        ControllerTokenMultisigWalletBalancesResponse,
        ControllerErrorResponse
      >({
        path: `/tokens/${id}/multisig-wallet-balances`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建统一Token工单。type 支持 MINT(铸造)、BURN(销毁) 和 TRANSFER(转账)，创建业务单和审批单。fromWalletAddress 在 BURN/TRANSFER 时为必需参数，用于指定代币来源的多签钱包地址
     *
     * @tags Tokens, Assets
     * @name OrdersCreate
     * @summary 创建Token工单(Token管理和资产管理)
     * @request POST:/tokens/{id}/orders
     * @secure
     */
    ordersCreate: (
      id: number,
      request: ControllerCreateTokenOrderRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerTokenOrderCreatedResponse,
        ControllerErrorResponse
      >({
        path: `/tokens/${id}/orders`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 构造 Safe 多签执行所需的 unsigned tx（token_orders.type 支持 MINT/BURN/TRANSFER/ADD）
     *
     * @tags Tokens, Assets
     * @name UnsignedTxList
     * @summary 获取mint/burn/transfer/add的未签名交易信息(Token管理和资产管理)
     * @request GET:/tokens/{id}/unsigned-tx
     * @secure
     */
    unsignedTxList: (
      id: number,
      query: {
        /** 类型 */
        type: "MINT" | "BURN" | "TRANSFER" | "ADD";
        /** MINT/TRANSFER 收款地址（BURN 不需要） */
        walletAddress?: string;
        /** 数量（支持小数，按代币精度 decimal 转换；ADD 不需要） */
        amount?: string;
        /** 来源钱包地址（BURN/TRANSFER 时必需，用于指定代币来源的多签钱包地址） */
        fromWalletAddress?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerTokenIssuanceTxResponse, ControllerErrorResponse>({
        path: `/tokens/${id}/unsigned-tx`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),
  };
  users = {
    /**
     * @description 分页查询平台账号列表
     *
     * @tags Users
     * @name UsersList
     * @summary 查询账号列表
     * @request GET:/users
     * @secure
     */
    usersList: (
      query?: {
        /** 关键字 */
        keyword?: string;
        /**
         * 状态：ACTIVE、DISABLED
         * @example "ACTIVE"
         */
        status?: string;
        /**
         * 角色编码，不传或为空则查询所有：SUPER_ADMIN、TOKEN_MANAGER、ASSET_MANAGER
         * @example "TOKEN_MANAGER"
         */
        roleCode?: string;
        /** 创建开始日期，格式 YYYY-MM-DD */
        startDate?: string;
        /** 创建结束日期，格式 YYYY-MM-DD */
        endDate?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerUserListResponse, ControllerErrorResponse>({
        path: `/users`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 创建平台账号，需传电邮、姓名、钱包地址，以及 TOKEN_MANAGER 或 ASSET_MANAGER 权限
     *
     * @tags Users
     * @name UsersCreate
     * @summary 创建账号
     * @request POST:/users
     * @secure
     */
    usersCreate: (
      request: ControllerCreateUserRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerCreateUserResponse, ControllerErrorResponse>({
        path: `/users`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 分页查询用户管理操作日志
     *
     * @tags Users
     * @name AuditLogsList
     * @summary 查询用户操作日志
     * @request GET:/users/audit-logs
     * @secure
     */
    auditLogsList: (
      query?: {
        /** 关键字 */
        keyword?: string;
        /**
         * 操作类型：CREATE_USER、UPDATE_USER_ROLES、DISABLE_USER、DELETE_USER
         * @example "CREATE_USER"
         */
        action?: string;
        /** 开始日期，格式 YYYY-MM-DD */
        startDate?: string;
        /** 结束日期，格式 YYYY-MM-DD */
        endDate?: string;
        /**
         * 页码
         * @default 1
         */
        page?: number;
        /**
         * 每页数量
         * @default 20
         */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerAccountHistoryListResponse,
        ControllerErrorResponse
      >({
        path: `/users/audit-logs`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 导出用户管理操作日志为 CSV 文件
     *
     * @tags Users
     * @name AuditLogsExportList
     * @summary 导出用户操作日志
     * @request GET:/users/audit-logs/export
     * @secure
     */
    auditLogsExportList: (
      query?: {
        /**
         * 操作类型：CREATE_USER、UPDATE_USER_ROLES、DISABLE_USER、DELETE_USER
         * @example "CREATE_USER"
         */
        action?: string;
        /** 开始日期，格式 YYYY-MM-DD */
        startDate?: string;
        /** 结束日期，格式 YYYY-MM-DD */
        endDate?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<File, ControllerErrorResponse>({
        path: `/users/audit-logs/export`,
        method: "GET",
        query: query,
        secure: true,
        ...params,
      }),

    /**
     * @description 根据 ID 获取账号详情
     *
     * @tags Users
     * @name UsersDetail
     * @summary 查询账号详情
     * @request GET:/users/{id}
     * @secure
     */
    usersDetail: (id: number, params: RequestParams = {}) =>
      this.request<ControllerUserDetailResponse, ControllerErrorResponse>({
        path: `/users/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 逻辑删除指定账号（将状态改为 DELETED），仅管理员可操作
     *
     * @tags Users
     * @name UsersDelete
     * @summary 删除账号
     * @request DELETE:/users/{id}
     * @secure
     */
    usersDelete: (id: number, params: RequestParams = {}) =>
      this.request<Record<string, any>, ControllerErrorResponse>({
        path: `/users/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 管理员重置指定用户的2FA状态，用户下次登录需要重新绑定
     *
     * @tags Users
     * @name Reset2FaCreate
     * @summary 重置用户2FA
     * @request POST:/users/{id}/reset-2fa
     * @secure
     */
    reset2FaCreate: (id: number, params: RequestParams = {}) =>
      this.request<ControllerReset2FAResponse, ControllerErrorResponse>({
        path: `/users/${id}/reset-2fa`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description 覆盖更新指定账号的角色列表，推荐直接传 roleCodes：TOKEN_MANAGER 或 ASSET_MANAGER
     *
     * @tags Users
     * @name RolesUpdate
     * @summary 更新账号角色
     * @request PUT:/users/{id}/roles
     * @secure
     */
    rolesUpdate: (
      id: number,
      request: ControllerUpdateUserRolesRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerUserRolesResponse, ControllerErrorResponse>({
        path: `/users/${id}/roles`,
        method: "PUT",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 更新指定账号状态
     *
     * @tags Users
     * @name StatusUpdate
     * @summary 更新账号状态
     * @request PUT:/users/{id}/status
     * @secure
     */
    statusUpdate: (
      id: number,
      request: ControllerUpdateUserStatusRequest,
      params: RequestParams = {},
    ) =>
      this.request<ControllerUserStatusResponse, ControllerErrorResponse>({
        path: `/users/${id}/status`,
        method: "PUT",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
  xkong = {
    /**
     * @description 用户赎回锁仓代币，更新已分配数量
     *
     * @tags Xkong-Vesting
     * @name VestingClaimCreate
     * @summary 赎回锁仓
     * @request POST:/xkong/vesting/claim
     * @secure
     */
    vestingClaimCreate: (
      body: ControllerClaimVestingRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerClaimVestingResultResponse,
        ControllerErrorResponse
      >({
        path: `/xkong/vesting/claim`,
        method: "POST",
        body: body,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 获取指定钱包地址可以赎回的锁仓记录列表（包含可赎回数量和下次解锁时间，分页）
     *
     * @tags Xkong-Vesting
     * @name VestingClaimableList
     * @summary 获取待赎回列表
     * @request GET:/xkong/vesting/claimable
     * @secure
     */
    vestingClaimableList: (
      query: {
        /** 钱包地址 */
        wallet_address: string;
        /** 链 ID */
        chain_id: string;
        /** 代币合约地址（可选） */
        token_address?: string;
        /** 页码（默认 1） */
        page?: number;
        /** 每页数量（默认 20，最大 100） */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerClaimableRecordListResponse,
        ControllerErrorResponse
      >({
        path: `/xkong/vesting/claimable`,
        method: "GET",
        query: query,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 统计指定钱包地址在指定链上的锁仓资产总览
     *
     * @tags Xkong-Vesting
     * @name VestingOverviewList
     * @summary 获取资产总览
     * @request GET:/xkong/vesting/overview
     * @secure
     */
    vestingOverviewList: (
      query: {
        /** 钱包地址 */
        wallet_address: string;
        /** 链 ID */
        chain_id: string;
        /** 代币合约地址 */
        token_address: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<ControllerVestingOverviewResponse, ControllerErrorResponse>({
        path: `/xkong/vesting/overview`,
        method: "GET",
        query: query,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 获取指定钱包地址在指定链上的所有锁仓记录（分页）
     *
     * @tags Xkong-Vesting
     * @name VestingRecordsList
     * @summary 获取锁仓记录列表
     * @request GET:/xkong/vesting/records
     * @secure
     */
    vestingRecordsList: (
      query: {
        /** 钱包地址 */
        wallet_address: string;
        /** 链 ID */
        chain_id: string;
        /** 代币合约地址（可选） */
        token_address?: string;
        /** 页码（默认 1） */
        page?: number;
        /** 每页数量（默认 20，最大 100） */
        pageSize?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        ControllerVestingRecordListResponse,
        ControllerErrorResponse
      >({
        path: `/xkong/vesting/records`,
        method: "GET",
        query: query,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description 获取指定锁仓记录的详细信息
     *
     * @tags Xkong-Vesting
     * @name VestingRecordsDetail
     * @summary 获取锁仓详情
     * @request GET:/xkong/vesting/records/{detailId}
     * @secure
     */
    vestingRecordsDetail: (detailId: number, params: RequestParams = {}) =>
      this.request<ControllerVestingDetailResponse, ControllerErrorResponse>({
        path: `/xkong/vesting/records/${detailId}`,
        method: "GET",
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}

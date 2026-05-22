# MetaMask 钱包集成文档

## 概述

本文档说明了本项目中所有唤起MetaMask钱包的位置，包括入参来源、签名功能、签名方法等详细信息。

所有 MetaMask 工具函数统一封装在 `src/utils/metamask.ts`，业务视图层直接导入使用，不再重复实现。

---

## 目录

1. [MetaMask调用位置汇总](#1-metamask调用位置汇总)
2. [签名功能详解](#2-签名功能详解)
3. [签名方法和方式](#3-签名方法和方式)
4. [入参来源和业务上下文](#4-入参来源和业务上下文)
5. [配置和工具函数](#5-配置和工具函数)
6. [错误处理](#6-错误处理)

---

## 1. MetaMask调用位置汇总

### 1.1 工具函数库 (metamask.ts) — 唯一实现

**文件路径:** `src/utils/metamask.ts`

| 导出函数 | 功能说明 |
|---------|---------|
| `getMetaMaskProvider()` | 获取MetaMask提供商实例（支持多钱包） |
| `ensureCorrectNetwork()` | 验证并切换到正确的区块链网络 |
| `connectMetaMask()` | 连接钱包并获取账户地址 |
| `signSafeTxWithMetaMask()` | EIP-712 Safe交易签名（通用） |
| `getUnsignedTxAndSign()` | 获取未签名交易并完成签名（封装全流程） |

---

### 1.2 代币详情页面 (TokenDetailView.vue)

**文件路径:** `src/views/token/TokenDetailView.vue`

| 函数调用 | 来源 | 功能说明 |
|---------|------|---------|
| `signSafeTxWithMetaMask()` | 导入自 `metamask.ts` | 签名 MINT/BURN Safe 交易 |
| `submitIssuance()` | 本地 | 提交代币发行工单（调用签名） |

**业务场景:** 代币MINT（铸造）和BURN（销毁）操作

---

### 1.3 审批管理页面 (ApprovalView.vue)

**文件路径:** `src/views/approval/ApprovalView.vue`

| 函数调用 | 来源 | 功能说明 |
|---------|------|---------|
| `signSafeTxWithMetaMask()` | 导入自 `metamask.ts` | 签名审批消息 |
| `actApprove()` | 本地 | 批准审批（调用签名） |
| `confirmReject()` | 本地 | 拒绝审批（调用签名） |

**业务场景:** 提案审批流程（通过/拒绝）

---

## 2. 签名功能详解

### 2.1 统一签名函数 signSafeTxWithMetaMask

所有场景均使用 `src/utils/metamask.ts` 中的 `signSafeTxWithMetaMask`：

```typescript
/**
 * 使用 MetaMask 签名 Safe 交易 (EIP-712)
 * @param safeTx Safe 交易数据（ControllerSafeTxPayload）
 * @param safeProxyAddress Safe 代理合约地址（可选，默认使用 SAFE_PROXY_ADDRESS）
 */
export async function signSafeTxWithMetaMask(
  safeTx: ControllerSafeTxPayload,
  safeProxyAddress: string = SAFE_PROXY_ADDRESS
): Promise<{ signature: string; unsignedTx: string }> {
  const ethereum = getMetaMaskProvider()
  if (!ethereum) throw new Error('請安裝 MetaMask 錢包，或確認 MetaMask 擴展已啟用')

  const accounts = await ethereum.request({ method: 'eth_requestAccounts' })
  if (!accounts?.length) throw new Error('請連接 MetaMask 錢包')

  await ensureCorrectNetwork(ethereum)

  const signerAddress = accounts[0]

  // EIP-712 Domain
  const domain = {
    chainId: CURRENT_CHAIN_ID,
    verifyingContract: safeProxyAddress,
  }

  // EIP-712 Types
  const types = {
    EIP712Domain: [
      { name: 'chainId', type: 'uint256' },
      { name: 'verifyingContract', type: 'address' },
    ],
    SafeTx: [
      { name: 'to', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'data', type: 'bytes' },
      { name: 'operation', type: 'uint8' },
      { name: 'safeTxGas', type: 'uint256' },
      { name: 'baseGas', type: 'uint256' },
      { name: 'gasPrice', type: 'uint256' },
      { name: 'gasToken', type: 'address' },
      { name: 'refundReceiver', type: 'address' },
      { name: 'nonce', type: 'uint256' },
    ],
  }

  // EIP-712 Message
  const message = {
    to: safeTx.to || '0x0000000000000000000000000000000000000000',
    value: safeTx.value || '0',
    data: safeTx.data || '0x',
    operation: safeTx.operation || 0,
    safeTxGas: safeTx.safeTxGas || '0',
    baseGas: safeTx.baseGas || '0',
    gasPrice: safeTx.gasPrice || '0',
    gasToken: safeTx.gasToken || '0x0000000000000000000000000000000000000000',
    refundReceiver: safeTx.refundReceiver || '0x0000000000000000000000000000000000000000',
    nonce: safeTx.nonce || 0,
  }

  const typedDataString = JSON.stringify({ domain, types, primaryType: 'SafeTx', message })

  const signature = await ethereum.request({
    method: 'eth_signTypedData_v4',
    params: [signerAddress, typedDataString],
  })

  return { signature, unsignedTx: JSON.stringify(message) }
}
```

**签名输出:**
- `signature`: MetaMask签名结果（十六进制字符串）
- `unsignedTx`: EIP-712 消息体（JSON字符串，提交给后端）

---

### 2.2 业务层调用示例

#### 代币发行场景 (TokenDetailView.vue)

```typescript
import { signSafeTxWithMetaMask } from '@/utils/metamask'
import { SAFE_PROXY_ADDRESS } from '@/config/blockchain'

// 1. 获取未签名交易
const txResponse = await api.tokens.unsignedTxList(tokenId, { type, amount, walletAddress })

// 2. 签名
const { signature } = await signSafeTxWithMetaMask(
  txResponse.data.safeTx!,
  txResponse.data.multisigAddress || SAFE_PROXY_ADDRESS
)
```

#### 审批场景 (ApprovalView.vue)

```typescript
import { signSafeTxWithMetaMask } from '@/utils/metamask'

// 审批通过
const { signature } = await signSafeTxWithMetaMask(record.approveUnsignedTx, record.multisigAddress)

// 审批拒绝
const { signature } = await signSafeTxWithMetaMask(record.rejectUnsignedTx, record.multisigAddress)
```

---

## 3. 签名方法和方式

### 3.1 MetaMask RPC 方法汇总

| RPC方法 | 用途 | 参数 | 返回值 |
|---------|------|------|--------|
| `eth_requestAccounts` | 请求用户连接钱包 | 无 | 账户地址数组 |
| `eth_chainId` | 获取当前链ID | 无 | 链ID (十六进制) |
| `wallet_switchEthereumChain` | 切换到指定网络 | `[{ chainId }]` | null |
| `wallet_addEthereumChain` | 添加新网络 | `[{ chainId, chainName, ... }]` | null |
| `eth_signTypedData_v4` | EIP-712 结构化数据签名 | `[signerAddress, typedData]` | 签名字符串 |

### 3.2 EIP-712 数据结构

```typescript
{
  domain: {
    chainId: CURRENT_CHAIN_ID,      // 由 VITE_CHAIN_ID 环境变量决定
    verifyingContract: '0x...'       // Safe 多签合约地址
  },
  types: {
    EIP712Domain: [...],
    SafeTx: [...],
  },
  primaryType: 'SafeTx',
  message: {
    to: '0x...',
    value: '0',
    // ...
  }
}
```

---

## 4. 入参来源和业务上下文

### 4.1 代币发行场景 (TokenDetailView.vue)

#### 业务流程

```
用户操作
  ↓
填写发行表单 (MINT/BURN)
  ↓
点击"提交"按钮
  ↓
submitIssuance()
  ↓
api.tokens.unsignedTxList()  →  获取 safeTx + multisigAddress
  ↓
signSafeTxWithMetaMask(safeTx, multisigAddress)  [来自 metamask.ts]
  ↓
唤起 MetaMask 签名
  ↓
获取 signature
  ↓
api.tokens.ordersCreate()  →  提交工单
  ↓
完成
```

#### 入参详解

**1. 未签名交易获取**

```typescript
const txResponse = await api.tokens.unsignedTxList(tokenId, {
  type: issuanceType.value,           // 'MINT' 或 'BURN'
  amount: issuanceAmount.value,        // 发行数量
  walletAddress: issuanceType.value === 'MINT' ? issuanceWalletAddress.value : undefined,
  fromWalletAddress: issuanceType.value === 'BURN' ? issuanceWalletAddress.value : undefined,
})
```

**API接口:** `GET /tokens/{id}/unsigned-tx`

**2. MetaMask 签名**

```typescript
const { signature } = await signSafeTxWithMetaMask(
  txResponse.data.safeTx!,
  txResponse.data.multisigAddress || SAFE_PROXY_ADDRESS
)
```

**3. 创建发行工单**

```typescript
await api.tokens.ordersCreate(tokenId, {
  type: issuanceType.value,
  amount: issuanceAmount.value,
  walletAddress: issuanceWalletAddress.value,
  signature,
  unsignedTx: JSON.stringify(txResponse.data.safeTx),
})
```

**API接口:** `POST /tokens/{id}/orders`

---

### 4.2 审批场景 (ApprovalView.vue)

#### 业务流程

```
审批列表页面
  ↓
用户查看审批详情
  ↓
调用 GET /proposals/{id} 获取详情
  - multisigAddress: 多签钱包地址
  - approveUnsignedTx: approve 的 SafeTx 数据
  - rejectUnsignedTx: reject 的 SafeTx 数据
  ↓
用户点击"批准"或"拒绝"按钮
  ↓
actApprove() 或 confirmReject()
  ↓
signSafeTxWithMetaMask(unsignedTx, multisigAddress)  [来自 metamask.ts]
  ↓
唤起 MetaMask 签名
  ↓
api.proposals.reviewCreate()  →  提交审批结果
  ↓
完成
```

#### 入参详解

**批准操作**

```typescript
const { signature } = await signSafeTxWithMetaMask(
  record.approveUnsignedTx,   // 来自 GET /proposals/{id}.approveUnsignedTx
  record.multisigAddress       // 来自 GET /proposals/{id}.multisigAddress
)

await api.proposals.reviewCreate({
  proposalNo: record.approvalNo,
  decision: 'yes',
  signature,
})
```

**拒绝操作**

```typescript
const { signature } = await signSafeTxWithMetaMask(
  record.rejectUnsignedTx,    // 来自 GET /proposals/{id}.rejectUnsignedTx
  record.multisigAddress
)

await api.proposals.reviewCreate({
  proposalNo: record.approvalNo,
  decision: 'no',
  signature,
})
```

**API接口:** `POST /proposals/review`

---

## 5. 配置和工具函数

### 5.1 区块链配置 (src/config/blockchain.ts)

```typescript
// 链 ID 定义
export const CHAIN_IDS = {
  ETHEREUM_MAINNET: 1,
  POLYGON_MAINNET: 137,
  POLYGON_MUMBAI: 80001,
  SEPOLIA_TESTNET: 11155111,
} as const

// 各链的 MetaMask 网络参数（用于 wallet_addEthereumChain）
export const CHAIN_CONFIGS: Record<number, ChainConfig> = {
  [CHAIN_IDS.ETHEREUM_MAINNET]: {
    chainName: 'Ethereum Mainnet',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://mainnet.infura.io/v3/'],
    blockExplorerUrls: ['https://etherscan.io'],
  },
  [CHAIN_IDS.POLYGON_MAINNET]: {
    chainName: 'Polygon Mainnet',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    rpcUrls: ['https://polygon-rpc.com'],
    blockExplorerUrls: ['https://polygonscan.com'],
  },
  [CHAIN_IDS.SEPOLIA_TESTNET]: {
    chainName: 'Sepolia Testnet',
    nativeCurrency: { name: 'SepoliaETH', symbol: 'SepoliaETH', decimals: 18 },
    rpcUrls: ['https://rpc.sepolia.org'],
    blockExplorerUrls: ['https://sepolia.etherscan.io'],
  },
}

// 当前链 ID —— 由环境变量 VITE_CHAIN_ID 决定
// develop: 11155111 (Sepolia)  test: 137 (Polygon)  production: 1 (Ethereum)
const envChainId = Number(import.meta.env.VITE_CHAIN_ID)
export const CURRENT_CHAIN_ID = Object.values(CHAIN_IDS).includes(envChainId)
  ? envChainId
  : CHAIN_IDS.SEPOLIA_TESTNET

// Safe 合约地址
export const SAFE_PROXY_ADDRESS = '0x29CA366aFB7c7d7Ee6495b5c6150D179A6bF7cc8'

// 审批验证合约地址（TODO: 更新为实际地址）
export const APPROVAL_VERIFYING_CONTRACT = '0x0000000000000000000000000000000000000000'
```

**环境与链的对应关系:**

| 环境文件 | VITE_CHAIN_ID | 使用网络 |
|---------|---------------|---------|
| `.env.development` | `11155111` | Sepolia Testnet |
| `.env.test` | `137` | Polygon Mainnet |
| `.env.production` | `1` | Ethereum Mainnet |

---

### 5.2 工具函数: 获取MetaMask提供商

**函数位置:** `src/utils/metamask.ts`（唯一实现）

```typescript
export function getMetaMaskProvider() {
  if (typeof window === 'undefined') return null

  const win = window as any

  if (win.ethereum?.isMetaMask) {
    if (win.ethereum.providers?.length) {
      const mm = win.ethereum.providers.find((p: any) => p.isMetaMask && !p.isBraveWallet)
      if (mm) return mm
    }
    return win.ethereum
  }

  if (win.ethereum?.providers?.length) {
    const mm = win.ethereum.providers.find((p: any) => p.isMetaMask && !p.isBraveWallet)
    if (mm) return mm
  }

  return null
}
```

**关键特性:**
1. **多钱包支持**: 检查 `window.ethereum.providers` 数组
2. **MetaMask识别**: 使用 `isMetaMask` 属性
3. **Brave钱包过滤**: 排除 `isBraveWallet`

---

### 5.3 工具函数: 网络验证和切换

**函数位置:** `src/utils/metamask.ts`（唯一实现）

```typescript
export async function ensureCorrectNetwork(
  ethereum: any,
  targetChainId: number = CURRENT_CHAIN_ID
) {
  const currentChainId = await ethereum.request({ method: 'eth_chainId' })
  if (parseInt(currentChainId, 16) === targetChainId) return

  const chainIdHex = `0x${targetChainId.toString(16)}`
  try {
    await ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chainIdHex }],
    })
  } catch (switchError: any) {
    if (switchError.code === 4902) {
      const cfg = CHAIN_CONFIGS[targetChainId]
      if (cfg) {
        await ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{ chainId: chainIdHex, ...cfg }],
        })
      } else {
        throw new Error(`請在 MetaMask 中手動添加鏈 ID ${targetChainId} 的網絡`)
      }
    } else {
      throw switchError
    }
  }
}
```

**处理流程:**
1. 获取用户当前网络
2. 比对目标网络（来自 `CURRENT_CHAIN_ID`）
3. 如果不同，请求切换网络
4. 如果网络不存在（4902），从 `CHAIN_CONFIGS` 查表自动添加
5. 覆盖三个网络：Ethereum Mainnet、Polygon Mainnet、Sepolia Testnet

---

### 5.4 API 类型定义 (src/api/index.ts)

#### SafeTx 载荷类型

```typescript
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
```

#### 创建代币工单请求

```typescript
export interface ControllerCreateTokenOrderRequest {
  amount: string;
  signature: string;
  type: "MINT" | "BURN";
  unsignedTx: string;
  walletAddress: string;
}
```

#### 提案审核请求

```typescript
export interface ControllerProposalReviewRequest {
  decision: "yes" | "no";
  proposalNo: string;
  signature: string;
}
```

---

## 6. 错误处理

### 6.1 MetaMask 错误代码

| 错误代码 | 含义 | 处理方式 |
|---------|------|---------|
| 4001 | 用户拒绝请求 | 捕获并显示错误信息 |
| 4902 | 网络不存在 | 从 CHAIN_CONFIGS 自动添加网络 |
| -32002 | 请求待处理 | 提示用户在MetaMask中操作 |
| -32603 | 内部错误 | 显示错误信息 |

### 6.2 常见错误及解决方案

| 错误信息 | 可能原因 | 解决方案 |
|---------|---------|---------|
| "請安裝 MetaMask" | 未检测到MetaMask | 引导用户安装MetaMask扩展 |
| "用戶拒絕簽名" | 用户在MetaMask中拒绝签名 | 提示用户重新操作 |
| "請在 MetaMask 中手動添加鏈 ID" | 未在 CHAIN_CONFIGS 中配置的链 | 手动添加或扩展 CHAIN_CONFIGS |
| "用戶拒絕連接錢包" | 用户拒绝连接请求 | 提示用户重新授权 |

---

## 7. 更新记录

| 日期 | 说明 | 主要变更 |
|------|------|---------|
| 2026-04-27 | 区块链配置重构 | CURRENT_CHAIN_ID 改为环境变量驱动；新增 CHAIN_CONFIGS；移除视图层重复的 MetaMask 函数，统一到 metamask.ts；新增 SEPOLIA_TESTNET 支持 |
| 2026-03-19 | metamask签名方式调整 | 统一使用EIP-712签名标准 |
| 2026-03-17 | 代币管理接口、链接metamask签名 | 初始MetaMask集成 |

---

## 8. 开发注意事项

### 8.1 配置检查清单

- [ ] 各环境 `.env` 文件中 `VITE_CHAIN_ID` 已配置正确
- [ ] 更新 `APPROVAL_VERIFYING_CONTRACT` 为实际的审批合约地址
- [ ] 测试多钱包场景（MetaMask + 其他钱包扩展）
- [ ] 验证各环境链切换正常

### 8.2 新增链支持

如需支持新链，只需在 `blockchain.ts` 中扩展：

```typescript
// 1. 在 CHAIN_IDS 中添加链 ID
export const CHAIN_IDS = {
  ...,
  NEW_CHAIN: 12345,
}

// 2. 在 CHAIN_CONFIGS 中添加网络参数
export const CHAIN_CONFIGS = {
  ...,
  [CHAIN_IDS.NEW_CHAIN]: {
    chainName: 'New Chain',
    nativeCurrency: { name: 'TOKEN', symbol: 'TKN', decimals: 18 },
    rpcUrls: ['https://rpc.newchain.io'],
    blockExplorerUrls: ['https://explorer.newchain.io'],
  },
}

// 3. 更新对应环境的 VITE_CHAIN_ID
```

### 8.3 安全注意事项

1. **签名验证**: 后端必须验证EIP-712签名的有效性
2. **重放攻击**: 使用 `nonce` 防止重放
3. **权限检查**: 验证签名者地址是否有相应权限
4. **合约地址**: 确保 `verifyingContract` 配置正确

---

## 附录

### A. MetaMask安装链接

- Chrome: https://chrome.google.com/webstore/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn
- Firefox: https://addons.mozilla.org/firefox/addon/ether-metamask/
- Edge: https://microsoftedge.microsoft.com/addons/detail/metamask/ejbalbakoplchlghecdalmeeeajnimhm

### B. 相关技术文档

- EIP-712 标准: https://eips.ethereum.org/EIPS/eip-712
- MetaMask API文档: https://docs.metamask.io/wallet/
- Safe Protocol: https://docs.safe.global/
- Polygon 网络: https://polygon.technology/
- Sepolia 测试网: https://sepolia.dev/

### C. 调试工具

- Sepolia Faucet: https://sepoliafaucet.com/
- Sepolia Scan: https://sepolia.etherscan.io/
- Polygon Scan: https://polygonscan.com/
- Etherscan: https://etherscan.io/

---

**文档版本:** 2.0
**最后更新:** 2026-04-27
**维护者:** 开发团队

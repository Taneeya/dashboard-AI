# MetaMask 签名测试页面说明

## 概述

本文档说明了 MetaMask 签名测试功能的实现，包括公共方法、测试页面和路由配置。

## 文件结构

### 1. 公共工具函数 - `src/utils/metamask.ts`

提供了一套完整的 MetaMask 钱包交互工具函数：

#### 主要功能：

- **`getMetaMaskProvider()`** - 获取 MetaMask provider（支持多钱包检测）
- **`ensureCorrectNetwork()`** - 检查并切换到正确的网络
- **`connectMetaMask()`** - 连接 MetaMask 并获取当前账户地址
- **`signSafeTxWithMetaMask()`** - 使用 MetaMask 签名 Safe 交易 (EIP-712)
- **`getUnsignedTxAndSign()`** - **核心方法**：通过钱包地址请求 `unsignedTxList` 接口并获取 MetaMask 签名

#### 使用示例：

```typescript
import { getUnsignedTxAndSign } from '@/utils/metamask'

// 获取未签名交易并签名
const result = await getUnsignedTxAndSign(
  walletAddress,  // 钱包地址
  tokenId,        // 代币 ID
  'TRANSFER',     // 类型：MINT | BURN | TRANSFER
  '1000'          // 金额
)

console.log(result.signature)    // 签名信息
console.log(result.unsignedTx)   // 未签名交易数据
console.log(result.txData)       // 交易详情
```

### 2. 测试页面 - `src/views/test/MetaMaskTestView.vue`

一个完整的测试页面，提供以下功能：

- ✅ 连接/断开 MetaMask 钱包
- ✅ 显示当前连接的钱包地址
- ✅ 配置签名参数（代币 ID、交易类型、金额）
- ✅ 调用 `unsignedTxList` 接口获取未签名交易
- ✅ 使用 MetaMask 进行 EIP-712 签名
- ✅ 显示签名结果和交易数据
- ✅ 一键复制功能

#### 访问地址：

```
http://localhost:5173/test/metamask
```

### 3. 路由配置

#### 路由定义 - `src/router/index.ts`

```typescript
{
  path: '/test/metamask',
  component: () => import('../views/test/MetaMaskTestView.vue'),
  meta: { public: true },
}
```

#### 白名单配置

测试页面已添加到认证白名单，**不需要登录即可访问**：

```typescript
const authWhitelist = [
  '/login',
  '/change-password',
  '/bind-2fa',
  '/verify-2fa',
  '/update-password',
  '/debug-storage',
  '/roleList',
  '/test/metamask'  // ← 新增
]
```

### 4. 菜单配置 - `src/components/layout/DashboardLayout.vue`

测试页面菜单项已添加到侧边栏，配置为**开发环境专用**：

```typescript
{
  label: 'MetaMask 测试',
  to: '/test/metamask',
  icon: TestTube,
  devOnly: true  // 仅在开发环境显示
}
```

菜单过滤逻辑：
- 开发环境：显示测试菜单，不需要权限检查
- 生产环境：自动隐藏测试菜单

## API 接口说明

### `GET /tokens/{id}/unsigned-tx`

请求未签名交易数据。

**请求参数：**
- `type`: 交易类型（`MINT` | `BURN` | `TRANSFER`）
- `amount`: 金额
- `walletAddress`: 钱包地址（可选，BURN 类型不需要）

**响应数据：**
```typescript
{
  type: string           // 交易类型
  amount: string         // 金额
  tokenAddress: string   // 代币合约地址
  multisigAddress: string // 多签钱包地址
  safeTx: {              // Safe 交易数据
    to: string
    value: string
    data: string
    operation: number
    safeTxGas: string
    baseGas: string
    gasPrice: string
    gasToken: string
    refundReceiver: string
    nonce: number
  }
}
```

## 签名流程

1. **连接钱包** - 用户点击"连接 MetaMask"按钮
2. **选择参数** - 输入代币 ID、选择交易类型（默认 TRANSFER）、输入金额
3. **请求接口** - 调用 `GET /tokens/{id}/unsigned-tx` 获取未签名交易
4. **MetaMask 签名** - 使用 EIP-712 标准进行签名
5. **显示结果** - 展示签名、未签名交易数据和交易详情

## 技术要点

### EIP-712 签名

使用 `eth_signTypedData_v4` 方法进行结构化数据签名：

```typescript
const signature = await ethereum.request({
  method: 'eth_signTypedData_v4',
  params: [signerAddress, unsignedTx],
})
```

### 网络检测与切换

自动检测当前网络，如果不匹配会提示用户切换：

- Sepolia Testnet (11155111)、Polygon Mainnet (137)、Ethereum Mainnet (1)：均已预配置，自动添加
- 当前使用网络由 `VITE_CHAIN_ID` 环境变量决定（develop=Sepolia, test=Polygon, production=Ethereum）
- 未知链 ID：提示用户手动添加

### 多钱包支持

智能检测多钱包环境，优先选择 MetaMask：

```typescript
if (win.ethereum.providers?.length) {
  const metaMaskProvider = win.ethereum.providers.find(
    p => p.isMetaMask && !p.isBraveWallet
  )
}
```

## 使用建议

### 开发环境

1. 直接访问 `/test/metamask` 进行测试
2. 或通过侧边栏"MetaMask 测试"菜单进入
3. 无需登录认证

### 集成到业务代码

在业务代码中使用公共方法：

```typescript
import { getUnsignedTxAndSign } from '@/utils/metamask'

// 在转账、铸造、销毁等场景调用
async function handleTransfer() {
  try {
    const result = await getUnsignedTxAndSign(
      walletAddress,
      tokenId,
      'TRANSFER',
      amount
    )

    // 使用签名信息提交给后端
    await submitTransaction({
      signature: result.signature,
      unsignedTx: result.unsignedTx,
      // ...
    })
  } catch (error) {
    console.error('签名失败:', error)
  }
}
```

## 注意事项

1. **钱包安装**：用户需要安装 MetaMask 浏览器扩展
2. **网络配置**：确保 MetaMask 连接到正确的网络
3. **钱包权限**：用户需要授权网站连接钱包
4. **签名确认**：每次签名都需要用户在 MetaMask 中确认
5. **生产环境**：测试菜单在生产环境自动隐藏

## 错误处理

常见错误及处理：

- `請安裝 MetaMask 錢包` - 未安装 MetaMask
- `用戶拒絕連接錢包` - 用户拒绝连接（错误代码 4001）
- `用戶拒絕簽名` - 用户拒绝签名（错误代码 4001）
- `用戶拒絕切換網絡` - 用户拒绝切换网络（错误代码 4001）
- `獲取未簽名交易失敗` - API 接口调用失败

## 相关文档

- [MetaMask 文档](https://docs.metamask.io/)
- [EIP-712 标准](https://eips.ethereum.org/EIPS/eip-712)
- [Safe 多签钱包](https://docs.safe.global/)

# MetaMask 签名功能实现总结

## 📦 架构概览

所有 MetaMask 相关逻辑统一封装在 `src/utils/metamask.ts`，业务视图层只需导入，无需重复实现。

```
src/config/blockchain.ts          ← 链 ID、网络参数、环境感知配置
src/utils/metamask.ts             ← MetaMask 工具函数（唯一实现）
  ├── getMetaMaskProvider()
  ├── ensureCorrectNetwork()
  ├── connectMetaMask()
  ├── signSafeTxWithMetaMask()    ← 通用 EIP-712 签名
  └── getUnsignedTxAndSign()      ← 封装完整流程（fetch + sign）

src/views/token/TokenDetailView.vue   ← 导入 signSafeTxWithMetaMask
src/views/approval/ApprovalView.vue   ← 导入 signSafeTxWithMetaMask
```

---

## 🔑 核心函数

### signSafeTxWithMetaMask()

通用 EIP-712 Safe 交易签名，两个业务场景均使用此函数：

```typescript
import { signSafeTxWithMetaMask } from '@/utils/metamask'

// 代币发行（TokenDetailView）
const { signature } = await signSafeTxWithMetaMask(
  txResponse.data.safeTx!,
  txResponse.data.multisigAddress || SAFE_PROXY_ADDRESS
)

// 审批通过（ApprovalView）
const { signature } = await signSafeTxWithMetaMask(
  record.approveUnsignedTx,
  record.multisigAddress
)

// 审批拒绝（ApprovalView）
const { signature } = await signSafeTxWithMetaMask(
  record.rejectUnsignedTx,
  record.multisigAddress
)
```

### getUnsignedTxAndSign()

封装「获取未签名交易 + 签名」完整流程，适用于需要内部调用 API 的场景：

```typescript
/**
 * @param tokenId 代币 ID
 * @param params.walletAddress 钱包地址
 * @param params.type 交易类型（MINT | BURN | TRANSFER）
 * @param params.amount 金额
 * @param params.fromWalletAddress 来源地址（BURN/TRANSFER 需要）
 */
export async function getUnsignedTxAndSign(
  tokenId: number,
  params: {
    walletAddress: string
    type: 'MINT' | 'BURN' | 'TRANSFER'
    amount: string
    fromWalletAddress?: string
  }
): Promise<{
  signature: string
  unsignedTx: string
  txData: ControllerTokenIssuanceTxResponse
}>
```

**工作流程：**
1. 调用 `GET /tokens/{id}/unsigned-tx` 接口获取 SafeTx 数据
2. 调用 `signSafeTxWithMetaMask()` 进行 EIP-712 签名
3. 返回签名、未签名交易和完整交易数据

---

## ⚙️ 环境配置

### 链 ID 按环境区分

| 环境文件 | `VITE_CHAIN_ID` | 网络 |
|---------|-----------------|------|
| `.env.development` | `11155111` | Sepolia Testnet |
| `.env.test` | `137` | Polygon Mainnet |
| `.env.production` | `1` | Ethereum Mainnet |

`CURRENT_CHAIN_ID` 在 `src/config/blockchain.ts` 中自动从 `VITE_CHAIN_ID` 读取，无需手动修改代码切换网络。

### 网络自动添加

`ensureCorrectNetwork()` 使用 `CHAIN_CONFIGS` 查表，自动支持三个网络的 MetaMask 添加，无需硬编码：

```typescript
// blockchain.ts 中的 CHAIN_CONFIGS 已配置：
// - Ethereum Mainnet (1)
// - Polygon Mainnet (137)
// - Sepolia Testnet (11155111)
```

---

## 📁 文件清单

| 文件路径 | 说明 |
|---------|------|
| `src/config/blockchain.ts` | 链 ID、网络参数、环境感知 CURRENT_CHAIN_ID |
| `src/utils/metamask.ts` | MetaMask 工具函数（核心，唯一实现） |
| `.env.development` | 开发环境：Sepolia Testnet |
| `.env.test` | 测试环境：Polygon Mainnet |
| `.env.production` | 生产环境：Ethereum Mainnet |
| `src/views/test/MetaMaskTestView.vue` | 测试页面 |
| `docs/METAMASK_INTEGRATION.md` | 完整集成文档 |
| `docs/METAMASK_TEST_PAGE.md` | 测试页面文档 |

---

## 🎯 使用场景

### 业务代码中直接使用

```typescript
import { signSafeTxWithMetaMask } from '@/utils/metamask'
import { SAFE_PROXY_ADDRESS } from '@/config/blockchain'

// 签名并提交
const { signature } = await signSafeTxWithMetaMask(safeTx, multisigAddress || SAFE_PROXY_ADDRESS)
```

### 完整流程（获取 + 签名）

```typescript
import { getUnsignedTxAndSign } from '@/utils/metamask'

const result = await getUnsignedTxAndSign(tokenId, {
  walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
  type: 'MINT',
  amount: '1000'
})

console.log('签名:', result.signature)
console.log('交易数据:', result.txData)
```

---

## 📝 注意事项

1. ⚠️ **MetaMask 必须已安装**：用户需要安装 MetaMask 浏览器扩展
2. 🌐 **链 ID 由环境变量控制**：切换环境自动对应不同网络，无需改代码
3. 🔐 **用户授权**：每次签名操作都需要用户在 MetaMask 中确认
4. 🚫 **测试菜单**：开发环境才显示 `/test/metamask` 菜单
5. 🔒 **安全性**：私钥不会离开用户钱包，签名在客户端完成

---

## ✅ 功能清单

- [x] 统一 MetaMask 工具函数库（metamask.ts）
- [x] 环境感知链 ID（VITE_CHAIN_ID）
- [x] CHAIN_CONFIGS 覆盖三个网络
- [x] 通用 EIP-712 签名（signSafeTxWithMetaMask）
- [x] 完整流程封装（getUnsignedTxAndSign）
- [x] 代币发行签名（TokenDetailView）
- [x] 审批流程签名（ApprovalView）
- [x] 网络自动切换/添加
- [x] 多钱包支持（MetaMask 优先）
- [x] 测试页面（/test/metamask）
- [x] 错误处理（用户拒绝、网络不存在等）

# 资产管理页面 API 集成总结

## 完成的工作

### 1. 创建了 Asset API 服务文件
**文件**: `src/services/asset/api.ts`

实现了以下 API 调用函数：
- `getContacts()` - 获取联系人列表（多签钱包和分发合约）
- `getChainTokens(chainId, walletAddress)` - 获取指定链和钱包的代币列表及余额
- `getAssetTransfers(walletAddress, options)` - 获取资产转账记录
- `getTokenUnsignedTx(tokenId, type, amount, walletAddress)` - 获取代币未签名交易
- `createTokenOrder(tokenId, request)` - 创建代币转账订单

### 2. 更新了类型定义
**文件**: `src/types/asset.ts`

在 `DistributionPool` 接口中添加了：
- `chainId?: string` - 链 ID
- `chainName?: string` - 链名称
- `balances.tokenId?: number` - 代币 ID
- `balances.tokenSymbol?: string` - 代币符号

### 3. 更新了 AssetView 页面
**文件**: `src/views/asset/AssetView.vue`

主要改动：
- 移除了 mock 数据导入，改用真实 API
- 添加了 `loadContacts()` 函数从 API 加载资产池列表
- 添加了 `loadPoolBalances(pool)` 函数加载特定池的代币余额
- 添加了 `loadTransferHistory(walletAddress)` 函数加载转账历史
- 在 `onMounted` 生命周期中初始化数据加载
- 添加了状态映射函数 `mapStatus()` 和 `mapExecutionStatus()`
- 修复了 `addressOrName()` 函数的 ref 访问

### 4. 更新了 TransferModal 组件
**文件**: `src/components/asset/TransferModal.vue`

主要改动：
- 移除了硬编码的地址选项，改用 API 动态加载
- 添加了 `loadContacts()` 函数加载收款地址列表
- 更新了 `submit()` 函数实现真实的转账流程：
  1. 验证表单数据
  2. 调用 `getTokenUnsignedTx()` 获取未签名交易
  3. 模拟钱包签名（TODO: 需要集成真实钱包）
  4. 调用 `createTokenOrder()` 提交转账订单
- 添加了 `tokenId` 和 `fromAddress` props
- 添加了 `submitting` 状态管理
- 更新了文本为中文

### 5. 更新了 AssetBalanceTable 组件
**文件**: `src/components/asset/AssetBalanceTable.vue`

- 在 `action` 事件的 payload 中添加了 `tokenId` 参数

## API 映射关系

根据图片中的标注，实现了以下 API 对应关系：

| 功能 | API 端点 | 实现位置 |
|------|---------|---------|
| get_contacts | `GET /contacts` | `AssetView.vue` - `loadContacts()` |
| get_chains__chainId__tokens | `GET /chains/{chainId}/tokens` | `AssetView.vue` - `loadPoolBalances()` |
| get_asset_transfers | `GET /asset-transfers` | `AssetView.vue` - `loadTransferHistory()` |
| get_tokens__id__unsigned_tx | `GET /tokens/{id}/unsigned-tx` | `TransferModal.vue` - `submit()` |
| post_tokens__id__orders | `POST /tokens/{id}/orders` | `TransferModal.vue` - `submit()` |

## 数据流程

### 页面加载流程
1. 组件挂载时调用 `loadContacts()` 获取所有资产池和分发池
2. 当用户选择一个池时，自动调用 `loadPoolBalances()` 获取该池的代币余额
3. 对于多签钱包，同时调用 `loadTransferHistory()` 获取转账历史

### 转账流程
1. 用户点击某个代币的"转账"按钮
2. 打开 TransferModal，自动加载可选的收款地址
3. 用户填写收款地址和金额
4. 点击提交后：
   - 调用 `GET /tokens/{id}/unsigned-tx` 获取未签名交易数据
   - 使用钱包对交易进行签名（当前为模拟签名）
   - 调用 `POST /tokens/{id}/orders` 提交转账订单
5. 后端创建审批流程，等待多签钱包成员审批

## 待完成的工作

### 1. 钱包集成
**优先级**: 高

当前转账流程中的签名部分使用的是模拟签名：
```typescript
const mockSignature = '0x' + '0'.repeat(130)
```

需要集成真实的 Web3 钱包（如 MetaMask）来：
- 获取用户的钱包地址
- 对未签名交易进行真实签名
- 处理签名失败的情况

### 2. 余额数据完善
**优先级**: 中

当前 `loadPoolBalances()` 函数中，`available` 和 `locked` 是临时计算的：
```typescript
available: parseFloat(token.balance || '0') * 0.7, // 临时假设可用 70%
locked: parseFloat(token.balance || '0') * 0.3, // 临时假设锁定 30%
```

需要：
- 确认后端 API 是否返回 `available` 和 `locked` 字段
- 如果没有，可能需要后端补充这些字段
- 或者前端从其他 API 获取锁仓信息

### 3. 代币单价
**优先级**: 低

当前代币单价（`unitPrice`）固定为 1.0，需要：
- 从价格 API 获取实时价格
- 或者后端返回价格信息

### 4. 分发历史记录
**优先级**: 中

当前只实现了多签钱包的转账历史，分发池的分发历史 (`distributionHistory`) 还需要：
- 确认对应的 API 端点
- 实现加载逻辑

### 5. 错误处理优化
**优先级**: 中

- 添加加载状态指示器（loading spinner）
- 改进错误提示的用户体验
- 添加重试机制

### 6. 国际化
**优先级**: 低

当前部分文本已改为中文硬编码，建议：
- 将所有文本添加到 i18n 配置文件
- 支持中英文切换

## 注意事项

1. **API 返回数据格式**：当前代码假设 API 返回的数据格式符合 TypeScript 类型定义，如果实际格式不同，需要调整数据转换逻辑。

2. **chainId 获取**：当前从 contacts API 中获取 chainId，请确保后端返回了这个字段。

3. **地址映射**：`systemAddressMap` 用于将地址映射为友好名称，当前从 contacts API 构建，如果需要更多地址映射，可能需要扩展。

4. **权限控制**：转账按钮使用了 `v-perms="ASSET_PERMISSIONS.MANAGE"` 指令，请确保权限系统正常工作。

5. **分页**：当前转账历史只加载第一页（pageSize=20），如果需要分页功能，需要添加分页控件。

## 测试建议

1. 测试资产池列表加载
2. 测试切换不同资产池
3. 测试代币余额显示
4. 测试转账模态框打开/关闭
5. 测试转账表单验证
6. 测试转账提交流程（在集成真实钱包前，可以先测试到获取未签名交易这一步）
7. 测试错误情况处理（如 API 失败、网络错误等）

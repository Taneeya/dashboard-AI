<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Wallet, Send } from 'lucide-vue-next'
import Tabs from '../../components/ui/Tabs.vue'
import AppTabsList from '../../components/ui/AppTabsList.vue'
import AppTabsTrigger from '../../components/ui/AppTabsTrigger.vue'
import TabsContent from '../../components/ui/TabsContent.vue'
import type { AssetTabKey, DistributionPool, DistributionRecord, TokenType, MultisigRecord } from '../../types/asset'
import AssetPoolHeader from '../../components/asset/AssetPoolHeader.vue'
import AssetBalanceTable from '../../components/asset/AssetBalanceTable.vue'
import ExecutionHistoryTable from '../../components/asset/ExecutionHistoryTable.vue'
import TransferModal from '../../components/asset/TransferModal.vue'
import DistributionModal from '../../components/asset/DistributionModal.vue'
import DistributionHistoryDrawer from '../../components/asset/DistributionHistoryDrawer.vue'
import Skeleton from '../../components/ui/Skeleton.vue'
import { formatAddressShort } from '../../lib/format'
import { getContacts, getChainTokens, getAssetTransfers } from '../../services/asset/api'
import { api } from '../../api/client'

const currentTab = ref<AssetTabKey>('multisig')

const { t } = useI18n()

const allPools = ref<DistributionPool[]>([])
const multisigPools = computed(() => allPools.value.filter((p) => p.type === 'multisig'))
const distributionPoolsOnly = computed(() => allPools.value.filter((p) => p.type === 'distribution'))

// 临时方案：chainName 到 chainId 的映射（后端应该直接返回 chainId）
const chainNameToId: Record<string, string> = {
  'Polygon': '137',
  'Ethereum': '1',
  'BSC': '56',
  'Arbitrum': '42161',
}

// type 类型代码到中文的映射
const typeToChineseName: Record<string, string> = {
  'MULTISIG': '多签钱包',
  'VEST': '锁仓分发',
  'DISTRIBUTOR': '即时分发',
}

// 存储每个池子的原始 type 字段
const poolTypeMap = ref<Record<string, string>>({})

// 用于生成池子名称的计数器
let poolCounter = 1

const selectedMultisigPool = ref<DistributionPool | null>(null)
const selectedDistributionPool = ref<DistributionPool | null>(null)

const multisigHistory = ref<MultisigRecord[]>([])
const distributionHistory = ref<DistributionRecord[]>([])
const systemAddressMap = ref<Record<string, string>>({})
const loading = ref(false)
const loadingBalances = ref(false)
const loadingHistory = ref(false)

// 加载联系人列表（资产池）
async function loadContacts() {
  loading.value = true
  try {
    const result = await getContacts()
    if (result.ok && result.data) {
      const pools: DistributionPool[] = []

      // 处理多签钱包
      if (result.data.multisigWallets) {
        for (const wallet of result.data.multisigWallets) {
          // 临时方案：通过 chainName 获取 chainId
          const chainId = (wallet as any).chainId || chainNameToId[wallet.chainName || ''] || ''

          // 后端返回的 type 是类型代码（MULTISIG/VEST/DISTRIBUTOR），需要翻译
          // name 字段如果后端有就用，没有就生成
          const walletName = (wallet as any).name || `资产池${poolCounter++}`
          const walletType = wallet.type || 'MULTISIG'

          const poolId = wallet.address || ''
          pools.push({
            id: poolId,
            name: walletName, // 使用 name 字段或生成的名称
            address: wallet.address || '',
            multisigWalletAddress: wallet.multisigWalletAddress,
            type: 'multisig',
            chainId: chainId,
            chainName: wallet.chainName,
            balances: []
          })
          // 记录地址映射，使用中文类型名
          if (wallet.address) {
            systemAddressMap.value[wallet.address] = typeToChineseName[walletType] || walletType
            // 存储原始 type 字段
            poolTypeMap.value[poolId] = typeToChineseName[walletType] || walletType
          }
        }
      }

      // 处理分发合约
      if (result.data.distributions) {
        for (const dist of result.data.distributions) {
          // 根据 type 字段判断分发合约类型
          const distributionType = (dist.type === 'VEST' || dist.type === 'DISTRIBUTOR')
            ? dist.type
            : undefined

          // 临时方案：通过 chainName 获取 chainId
          const chainId = (dist as any).chainId || chainNameToId[dist.chainName || ''] || ''

          // 后端返回的 type 是类型代码（VEST/DISTRIBUTOR），需要翻译
          // name 字段如果后端有就用，没有就生成
          const distName = (dist as any).name || `分发池${poolCounter++}`
          const distType = dist.type || 'DISTRIBUTOR'

          const poolId = dist.address || ''
          pools.push({
            id: poolId,
            name: distName, // 使用 name 字段或生成的名称
            address: dist.address || '',
            multisigWalletAddress: dist.multisigWalletAddress,
            type: 'distribution',
            distributionType, // VEST=锁仓分发，DISTRIBUTOR=即时分发
            chainId: chainId,
            chainName: dist.chainName,
            balances: [],
          })
          // 记录地址映射，使用中文类型名
          if (dist.address) {
            systemAddressMap.value[dist.address] = typeToChineseName[distType] || distType
            // 存储原始 type 字段
            poolTypeMap.value[poolId] = typeToChineseName[distType] || distType
          }
        }
      }

      allPools.value = pools
    }
  } catch (error) {
    console.error('Failed to load contacts:', error)
  } finally {
    loading.value = false
  }
}

// 加载指定资产池的代币余额
async function loadPoolBalances(pool: DistributionPool) {
  if (!pool.chainId || !pool.address) return

  loadingBalances.value = true
  try {
    const result = await getChainTokens(pool.chainId, pool.address)
    if (result.ok && result.data) {
      // 从 API 获取汇总数据
      const apiData = result.data as any
      pool.totalBalance = parseFloat(apiData.totalBalance || '0')
      pool.totalPendingAmount = parseFloat(apiData.totalPendingAmount || '0')
      pool.totalAvailable = Math.max(0, pool.totalBalance - pool.totalPendingAmount)

      // 处理代币详情列表
      if (result.data.list) {
        pool.balances = result.data.list.map((token) => {
          const balance = parseFloat((token as any).balance || '0')
          const pendingAmount = parseFloat((token as any).pendingAmount || '0')
          const available = Math.max(0, balance - pendingAmount)
          return {
            token: (token.tokenSymbol || '') as TokenType,
            tokenId: token.id,
            tokenSymbol: token.tokenSymbol,
            total: balance,
            locked: pendingAmount,
            available: available,
            unitPrice: 1.0, // 临时假设单价
            ...token
          }
        })
      }
    }
  } catch (error) {
    console.error('Failed to load pool balances:', error)
  } finally {
    loadingBalances.value = false
  }
}

// 加载转账历史记录
async function loadTransferHistory(walletAddress: string) {
  loadingHistory.value = true
  try {
    const result = await getAssetTransfers(walletAddress, { page: 1, pageSize: 20 })
    if (result.ok && result.data && result.data.transferRecords) {
      multisigHistory.value = result.data.transferRecords.map((record) => ({
        id: record.orderId?.toString() || '',
        launchTime: record.appliedAt || '',
        tokenName: (record.tokenSymbol || '') as TokenType,
        amount: parseFloat(record.amount || '0'),
        from: record.from || '',
        to: record.to || '',
        applicant: record.applicantName || '',
        status: mapStatus(record.status),
        executionStatus: mapExecutionStatus(record.status),
        executionStatusText: record.status,
        typeText: record.type,
        txHash: record.txUrl,
        approvalHistory: [],
        ...(record as any)
      }))
    }
  } catch (error) {
    console.error('Failed to load transfer history:', error)
  } finally {
    loadingHistory.value = false
  }
}

// 加载分发历史记录
async function loadDistributionHistory(walletAddress: string) {
  loadingHistory.value = true
  try {
    const result = await api.distributions.distributionsList({
      page: 1,
      pageSize: 20,
      contractAddress: walletAddress,
    })
    if (result.data?.list) {
      // 过滤出属于当前钱包地址的分发记录
      const filtered = result.data.list || []

      distributionHistory.value = filtered.map((record: any) => ({
        ...record,
        id: record.proposalId?.toString() || '',
        launchTime: record.createdAt || '',
        type: record.distributionType === "INSTANT" ? 'instant' : 'locked',
        tokenName: (record.tokenSymbol || '') as TokenType,
        totalUsers: record.totalUsers || 0,
        totalTokens: parseFloat(record.totalAmount || '0'),
        applicant: record.applicantName || '',
        status: mapStatus(record.status),
        oldStatus: record.status,
        // executionStatus: mapExecutionStatus(record.status),
        executionStatusText: record.status,
        typeText: record.distributionType === "INSTANT" ? '即時分發' : '鎖倉分發',
        progress: record.progress || 0,
        approvalHistory: [],
      }))
    }
  } catch (error) {
    console.error('Failed to load distribution history:', error)
  } finally {
    loadingHistory.value = false
  }
}

// 状态映射辅助函数
function mapStatus(status?: string): 'approved' | 'rejected' | 'pending' {
  if (!status) return 'pending'
  const s = status.toUpperCase()
  if (s.includes('APPROVED') || s.includes('SUCCESS') || s.includes('COMPLETED')) return 'approved'
  if (s.includes('REJECTED') || s.includes('FAILED')) return 'rejected'
  return 'pending'
}

function mapExecutionStatus(status?: string): 'executing' | 'completed' | 'failed' {
  if (!status) return 'executing'
  const s = status.toUpperCase()
  if (s.includes('COMPLETED') || s.includes('SUCCESS')) return 'completed'
  if (s.includes('FAILED') || s.includes('REJECTED')) return 'failed'
  return 'executing'
}

watch(
  multisigPools,
  (list) => {
    if (!selectedMultisigPool.value && list[0]) {
      selectedMultisigPool.value = list[0]
      // 加载余额
      if (list[0]) {
        loadPoolBalances(list[0])
        loadTransferHistory(list[0].address)
      }
    }
  },
  { immediate: true },
)

watch(
  distributionPoolsOnly,
  (list) => {
    if (!selectedDistributionPool.value && list[0]) {
      selectedDistributionPool.value = list[0]
      // 加载余额和执行记录
      if (list[0]) {
        loadPoolBalances(list[0])
        loadDistributionHistory(list[0].address)
      }
    }
  },
  { immediate: true },
)

watch(selectedMultisigPool, (pool) => {
  if (pool) {
    loadPoolBalances(pool)
    loadTransferHistory(pool.address)
  }
})

watch(selectedDistributionPool, (pool) => {
  if (pool) {
    loadPoolBalances(pool)
    loadDistributionHistory(pool.address)
  }
})

// 初始化加载数据
onMounted(() => {
  loadContacts()
})

function getPoolDisplayName(pool: DistributionPool) {
  // pool names are backend-returned data; do not i18n
  return pool.name
}

function addressOrName(address: string) {
  return systemAddressMap.value[address] || formatAddressShort(address)
}

function actionLabel(poolType: 'multisig' | 'distribution') {
  return poolType === 'multisig' ? t('asset.action.transfer') : t('asset.action.distribute')
}

const transferOpen = ref(false)
const distributionOpen = ref(false)
const selectedToken = ref<TokenType>('GMHT')
const selectedTokenBalance = ref(0)
const selectedTokenId = ref<number>()
const selectItem = ref<any>(null)
const fromAddress = ref('')

function onBalanceAction(payload: { token: TokenType; available: number; tokenId?: number }) {
  selectedToken.value = payload.token
  selectedTokenBalance.value = payload.available
  selectedTokenId.value = payload.tokenId
  selectItem.value = payload

  fromAddress.value = currentTab.value === 'multisig'
    ? (selectedMultisigPool.value?.address || '')
    : (selectedDistributionPool.value?.address || '')
  if (currentTab.value === 'multisig') transferOpen.value = true
  else distributionOpen.value = true
}

const drawerOpen = ref(false)
const selectedRecord = ref<DistributionRecord | null>(null)

async function loadDistributionDetail(record: DistributionRecord): Promise<DistributionRecord | null> {
  const distributionId = Number((record as any).distributionId)
  if (!distributionId || !Number.isFinite(distributionId)) {
    return null
  }

  const response = await api.distributions.distributionsDetail(distributionId)
  const detail = response.data
  const distributionType = (detail?.distributionType || '').toUpperCase()

  return {
    ...record,
    id: detail?.taskNo || record.id,
    launchTime: detail?.createdAt || record.launchTime,
    type: distributionType === 'INSTANT' ? 'instant' : 'locked',
    distributionType: distributionType as DistributionRecord['distributionType'],
    createdBy: detail?.createdBy || record.createdBy,
    executionStatus: detail?.executionStatus
      ? {
        completedCount: detail.executionStatus.completedCount || '',
        completedPercentage: detail.executionStatus.completedPercentage || 0,
        status: detail.executionStatus.status || '',
      }
      : record.executionStatus,
    payload: (detail?.payload || record.payload) as DistributionRecord['payload'],
    reviewRecords: detail?.reviewRecords || record.reviewRecords,
  }
}

async function viewDistributionRecord(record: DistributionRecord) {
  drawerOpen.value = true
  // selectedRecord.value = record
  try {
    const detail = await loadDistributionDetail(record)
    if (detail) {
      selectedRecord.value = detail
    }
  } catch (error) {
    console.error('Failed to load distribution detail:', error)
  }
}

watch(currentTab, () => {
  // close cross-tab UI to keep things predictable
  transferOpen.value = false
  distributionOpen.value = false
  drawerOpen.value = false
  selectedRecord.value = null
})
</script>

<template>
  <div class="space-y-6">
    <header class="h-16 bg-white px-8 flex items-center sticky top-0 z-40 border-b border-slate-200">
      <h2 class="text-lg font-bold text-slate-800">{{ $t('nav.asset') }}</h2>
    </header>

    <div class="page-container">
      <Tabs v-model="currentTab"
            class="space-y-6">
        <AppTabsList>
          <AppTabsTrigger value="multisig">
            <Wallet class="w-4 h-4" />
            {{ t('asset.tabs.assetPool') }}
          </AppTabsTrigger>
          <AppTabsTrigger value="distribution">
            <Send class="w-4 h-4" />
            {{ t('asset.tabs.distributionPool') }}
          </AppTabsTrigger>
        </AppTabsList>

        <TabsContent value="multisig"
                     class="space-y-6">
          <!-- 初始加载骨架：联系人尚未返回时展示 -->
          <div v-if="loading"
               class="bg-white rounded-xl shadow-sm border border-slate-200">
            <div class="py-5 px-4 sm:px-6 border-b border-slate-100">
              <div class="flex flex-wrap items-center gap-3">
                <Skeleton class="h-7 w-32" />
                <Skeleton class="h-6 w-20 rounded-lg" />
                <Skeleton class="h-6 w-16 rounded-lg" />
                <Skeleton class="h-6 w-52 rounded-lg" />
              </div>
            </div>
            <div class="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              <div>
                <Skeleton class="h-3 w-16 mb-2" />
                <Skeleton class="h-9 w-36" />
              </div>
              <div />
              <div>
                <Skeleton class="h-3 w-20 mb-2" />
                <Skeleton class="h-9 w-36" />
              </div>
            </div>
            <div class="border-t border-slate-100">
              <div class="bg-slate-50/50 border-y border-slate-100 px-6 py-4 flex gap-6">
                <Skeleton class="h-3 w-10" />
                <Skeleton class="h-3 w-14 ml-auto" />
                <Skeleton class="h-3 w-16" />
                <Skeleton class="h-3 w-12" />
              </div>
              <div v-for="i in 2"
                   :key="i"
                   class="px-6 py-5 flex items-center gap-4 border-b border-slate-100 last:border-0">
                <div class="flex items-center gap-3">
                  <Skeleton class="w-10 h-10 rounded-full shrink-0" />
                  <Skeleton class="h-4 w-14" />
                </div>
                <Skeleton class="h-5 w-24 ml-auto" />
                <Skeleton class="h-5 w-24" />
                <Skeleton class="h-9 w-20 rounded-xl" />
              </div>
            </div>
          </div>

          <AssetPoolHeader v-else-if="selectedMultisigPool"
                           :pool="selectedMultisigPool"
                           :pools="multisigPools"
                           :type-label="t('asset.poolType.multisigWallet')"
                           :type-display-name="poolTypeMap[selectedMultisigPool.id]"
                           :loading="loadingBalances"
                           @select="(p) => (selectedMultisigPool = p)">
            <AssetBalanceTable :pool="selectedMultisigPool"
                               :action-label="actionLabel('multisig')"
                               :loading="loadingBalances"
                               @action="onBalanceAction" />
          </AssetPoolHeader>

          <ExecutionHistoryTable mode="multisig"
                                 :multisig-history="multisigHistory"
                                 :distribution-history="distributionHistory"
                                 :address-label="addressOrName"
                                 :loading="loadingHistory" />
        </TabsContent>

        <TabsContent value="distribution"
                     class="space-y-6">
          <!-- 初始加载骨架：联系人尚未返回时展示 -->
          <div v-if="loading"
               class="bg-white rounded-xl shadow-sm border border-slate-200">
            <div class="py-5 px-4 sm:px-6 border-b border-slate-100">
              <div class="flex flex-wrap items-center gap-3">
                <Skeleton class="h-7 w-32" />
                <Skeleton class="h-6 w-20 rounded-lg" />
                <Skeleton class="h-6 w-16 rounded-lg" />
                <Skeleton class="h-6 w-52 rounded-lg" />
              </div>
            </div>
            <div class="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              <div>
                <Skeleton class="h-3 w-16 mb-2" />
                <Skeleton class="h-9 w-36" />
              </div>
              <div />
              <div>
                <Skeleton class="h-3 w-20 mb-2" />
                <Skeleton class="h-9 w-36" />
              </div>
            </div>
            <div class="border-t border-slate-100">
              <div class="bg-slate-50/50 border-y border-slate-100 px-6 py-4 flex gap-6">
                <Skeleton class="h-3 w-10" />
                <Skeleton class="h-3 w-14 ml-auto" />
                <Skeleton class="h-3 w-16" />
                <Skeleton class="h-3 w-12" />
              </div>
              <div v-for="i in 2"
                   :key="i"
                   class="px-6 py-5 flex items-center gap-4 border-b border-slate-100 last:border-0">
                <div class="flex items-center gap-3">
                  <Skeleton class="w-10 h-10 rounded-full shrink-0" />
                  <Skeleton class="h-4 w-14" />
                </div>
                <Skeleton class="h-5 w-24 ml-auto" />
                <Skeleton class="h-5 w-24" />
                <Skeleton class="h-9 w-20 rounded-xl" />
              </div>
            </div>
          </div>

          <AssetPoolHeader v-else-if="selectedDistributionPool"
                           :pool="selectedDistributionPool"
                           :pools="distributionPoolsOnly"
                           :type-label="t('asset.poolType.distributionContract')"
                           :type-display-name="poolTypeMap[selectedDistributionPool.id]"
                           :pool-display-name="getPoolDisplayName"
                           :loading="loadingBalances"
                           @select="(p) => (selectedDistributionPool = p)">
            <AssetBalanceTable :pool="selectedDistributionPool"
                               :action-label="actionLabel('distribution')"
                               :loading="loadingBalances"
                               @action="onBalanceAction" />
          </AssetPoolHeader>

          <ExecutionHistoryTable mode="distribution"
                                 :multisig-history="multisigHistory"
                                 :distribution-history="distributionHistory"
                                 :loading="loadingHistory"
                                 @view-distribution="viewDistributionRecord" />
        </TabsContent>
      </Tabs>
    </div>

    <TransferModal v-model:open="transferOpen"
                   :selected-token="selectedToken"
                   :available-balance="selectedTokenBalance"
                   :token-id="selectedTokenId"
                   :from-address="fromAddress" />

    <DistributionModal v-model:open="distributionOpen"
                       :pool="currentTab === 'multisig' ? selectedMultisigPool : selectedDistributionPool"
                       :selected-token="selectedToken"
                       :token-id="selectedTokenId"
                       :item="selectItem" />

    <DistributionHistoryDrawer v-model:open="drawerOpen"
                               :record="selectedRecord" />
  </div>
</template>

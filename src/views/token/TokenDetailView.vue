<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Coins } from 'lucide-vue-next'

import Button from '../../components/ui/Button.vue'
import DecimalInput from '../../components/ui/DecimalInput.vue'
import CustomSelect from '../../components/ui/CustomSelect.vue'
import DataTable from '../../components/ui/DataTable.vue'
import type { TableColumn } from '../../components/ui/DataTable.vue'
import type {
  ControllerTokenDetailItem,
  ControllerTokenOperationRecord,
} from '../../api/index'
import { api } from '../../api/client'
import { formatAddress, formatDateHK, formatDateTimeHK } from '../../lib/utils'
import { formatNumber } from '../../lib/format'
import { toast } from '../../composables/useToast'
import { TOKEN_PERMISSIONS } from '../../config/permissions'
import { hasPermission } from '../../directives/permission'
import { SAFE_PROXY_ADDRESS } from '../../config/blockchain'
import { signSafeTxWithMetaMask } from '../../utils/metamask'
import { validateAmount, validateRequired } from '../../utils/validation'
import CopyButton from '../../components/ui/CopyButton.vue'
import { getAssetExecutionTypeI18nKeyMap } from '@/enums/asset/assetExecutionTypeEnum'
import { getApprovalStatusI18nKey, getApprovalStatusTagClass } from '@/enums/approval'
import Modal from '@/components/ui/Modal.vue'

const route = useRoute()
const router = useRouter()
const tokenId = Number(route.params.id || 0)

const { t } = useI18n()

const issueOpen = ref(false)
const loading = ref(false)
const selectedToken = ref<ControllerTokenDetailItem | null>(null)
const tokenHistory = ref<ControllerTokenOperationRecord[]>([])

// 操作历史表格列配置
const historyColumns = computed<TableColumn<ControllerTokenOperationRecord>[]>(() => [
  {
    key: 'type',
    label: t('token.history.table.type'),
    field: 'type',
    formatter: (value) => t(getAssetExecutionTypeI18nKeyMap(value)),
    className: 'font-medium text-slate-900',
  },
  {
    key: 'appliedAt',
    label: t('token.history.table.applyTime'),
    field: 'appliedAt',
    formatter: (value) => formatDateTimeHK(value),
    className: 'text-slate-600',
  },
  {
    key: 'applicantName',
    label: t('token.history.table.applicant'),
    field: 'applicantName',
    formatter: (value) => value || '-',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'amount',
    label: t('token.history.table.amount'),
    field: 'amount',
    formatter: (value) => value ? formatNumber(Number(value)) : '-',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'status',
    label: t('token.history.table.status'),
    align: 'center',
  },
  {
    key: 'action',
    label: t('token.history.table.action'),
    align: 'center',
  },
])

// 发行工单表单
const issuanceType = ref<'MINT' | 'BURN'>('MINT')
const issuanceAmount = ref('')
const issuanceWalletAddress = ref('')
const issuanceLoading = ref(false)

// 按钮样式 computed
const getButtonClass = (type: 'MINT' | 'BURN') => computed(() => {
  const isSelected = issuanceType.value === type
  return [
    'flex-1 justify-start gap-3 h-auto py-3 rounded-lg border-2',
    isSelected ? 'border-slate-900' : 'border-slate-200 hover:border-slate-300'
  ].join(' ')
})

const getRadioClass = (type: 'MINT' | 'BURN') => computed(() => {
  const isSelected = issuanceType.value === type
  return [
    'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
    isSelected ? 'border-slate-900' : 'border-slate-300'
  ].join(' ')
})

const mintButtonClass = getButtonClass('MINT')
const burnButtonClass = getButtonClass('BURN')
const mintRadioClass = getRadioClass('MINT')
const burnRadioClass = getRadioClass('BURN')

// 接收地址选项（从API获取）
const receiverAddressOptions = ref<{ value: string; label: string }[]>([
  { value: '', label: '請選擇接收地址' },
])

// 销毁地址选项（从API获取）
const burnAddressOptions = ref<{ value: string; label: string; description?: string }[]>([])

// 验证错误
const issuanceAmountError = ref('')
const issuanceWalletAddressError = ref('')
const issuanceAmountTouched = ref(false)
const issuanceWalletAddressTouched = ref(false)

// 获取当前选中销毁地址的余额
const currentBurnAddressBalance = computed(() => {
  if (issuanceType.value !== 'BURN' || !issuanceWalletAddress.value) {
    return undefined
  }
  const data = burnAddressData.value.find(
    (item) => item.walletAddress === issuanceWalletAddress.value
  )
  return data ? data.balance : undefined
})

// 加载多签钱包列表作为接收地址选项
async function loadReceiverAddresses() {
  try {
    const response = await api.multisigWallets.multisigWalletsList({ page: 1, pageSize: 100 })
    if (response.data?.list) {
      const options = response.data?.list?.map((wallet: any) => ({
        value: wallet.walletAddress || '',
        label: wallet.walletName,
        description: wallet.walletAddress,
      }))
      receiverAddressOptions.value = options
    }
  } catch (error) {
    console.error('Failed to load receiver addresses:', error)
  }
}

// 存储销毁地址的完整数据（包含余额）
const burnAddressData = ref<Array<{ walletAddress: string; walletName: string; balance: string }>>([])

// 加载销毁地址选项（从多签钱包余额列表获取）
async function loadBurnAddresses() {
  if (!tokenId) return
  try {
    const response = await api.tokens.multisigWalletBalancesList(tokenId)
    if (response.data?.list) {
      // 保存完整数据
      burnAddressData.value = response.data.list.map((wallet) => ({
        walletAddress: wallet.walletAddress || '',
        walletName: wallet.walletName || '',
        balance: wallet.balance || '0',
      }))

      // 生成下拉选项
      const options = burnAddressData.value.map((wallet) => ({
        value: wallet.walletAddress,
        label: wallet.walletName,
        description: wallet.walletAddress,
      }))
      burnAddressOptions.value = options

      // 如果只有一条数据且是 BURN 模式，自动选中
      if (options.length === 1 && issuanceType.value === 'BURN' && options[0]) {
        issuanceWalletAddress.value = options[0].value
      }
    }
  } catch (error) {
    console.error('Failed to load burn addresses:', error)
  }
}

// 加载代币详情
async function loadTokenDetail() {
  if (!tokenId) return
  loading.value = true
  try {
    const response = await api.tokens.tokensDetail(tokenId)
    selectedToken.value = response.data?.token || null
    tokenHistory.value = response.data?.operationRecords || []
  } catch (error: any) {
    console.error('Failed to load token detail:', error)
    toast({ message: error?.message || '加載代幣詳情失敗', type: 'error' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadTokenDetail()
  loadReceiverAddresses()
  loadBurnAddresses()
})

function tokenTypeLabel(type?: 'SECURITY' | 'UTILITY') {
  return type === 'UTILITY' ? String(t('token.type.functional')) : String(t('token.type.security'))
}


function goBack() {
  router.push('/token-list')
}


// 验证金额字段
function validateIssuanceAmount() {
  const result = validateAmount(issuanceAmount.value, true)
  if (!result.valid) {
    issuanceAmountError.value = result.error || ''
    return
  }

  // 如果是销毁模式，检查金额是否超过余额
  if (issuanceType.value === 'BURN' && currentBurnAddressBalance.value) {
    const amount = Number(issuanceAmount.value)
    const balance = Number(currentBurnAddressBalance.value)
    if (amount > balance) {
      issuanceAmountError.value = '銷毀數量不能超過錢包餘額'
      return
    }
  }

  issuanceAmountError.value = ''
}

// 验证接收地址字段（铸造和销毁时都需要）
function validateIssuanceWalletAddress() {
  const fieldName = issuanceType.value === 'MINT' ? '接收地址' : '銷毀地址'
  const result = validateRequired(issuanceWalletAddress.value, fieldName)
  issuanceWalletAddressError.value = result.valid ? '' : result.error || ''
}

// 失焦处理
function handleIssuanceAmountBlur() {
  issuanceAmountTouched.value = true
  validateIssuanceAmount()
}

// 监听输入变化
watch(issuanceAmount, () => {
  if (issuanceAmountTouched.value) validateIssuanceAmount()
})

watch(issuanceWalletAddress, () => {
  if (issuanceWalletAddressTouched.value) {
    validateIssuanceWalletAddress()
    // 销毁地址变化时，重新验证金额（因为余额可能变化）
    if (issuanceType.value === 'BURN' && issuanceAmountTouched.value) {
      validateIssuanceAmount()
    }
  }
})

// 监听类型变化，切换时重置地址
watch(issuanceType, () => {
  issuanceWalletAddressError.value = ''
  issuanceWalletAddressTouched.value = false
  if (issuanceType.value === 'BURN') {
    // 如果只有一条销毁地址，自动选中；否则清空让用户选择
    if (burnAddressOptions.value.length === 1 && burnAddressOptions.value[0]) {
      issuanceWalletAddress.value = burnAddressOptions.value[0].value
    } else {
      issuanceWalletAddress.value = ''
      issuanceAmount.value = ''
    }
  } else {
    issuanceWalletAddress.value = ''
    issuanceAmount.value = ''
  }
})

// 创建发行工单
async function submitIssuance() {
  // 标记所有字段为已触摸
  issuanceAmountTouched.value = true
  issuanceWalletAddressTouched.value = true

  // 执行验证
  validateIssuanceAmount()
  validateIssuanceWalletAddress()

  // 检查验证是否通过
  if (issuanceAmountError.value || issuanceWalletAddressError.value) {
    return
  }

  if (!issuanceAmount.value || !issuanceWalletAddress.value) {
    toast({ message: '請填寫完整信息', type: 'error' })
    return
  }

  // 检查权限
  const requiredPermission = issuanceType.value === 'MINT' ? TOKEN_PERMISSIONS.MINT_CREATE : TOKEN_PERMISSIONS.BURN_CREATE
  if (!hasPermission(requiredPermission)) {
    toast({ message: `您沒有${issuanceType.value === 'MINT' ? '鑄造' : '銷毀'}的權限`, type: 'warning' })
    return
  }

  issuanceLoading.value = true
  try {
    console.log("params:", {
      type: issuanceType.value,
      amount: issuanceAmount.value,
      walletAddress: issuanceType.value === 'MINT' ? issuanceWalletAddress.value : undefined,
      fromWalletAddress: issuanceType.value === 'BURN' ? issuanceWalletAddress.value : undefined
    });

    // 1. 获取 unsigned-tx 交易信息
    const txResponse = await api.tokens.unsignedTxList(tokenId, {
      type: issuanceType.value,
      amount: issuanceAmount.value,
      walletAddress: issuanceType.value === 'MINT' ? issuanceWalletAddress.value : undefined,
      fromWalletAddress: issuanceType.value === 'BURN' ? issuanceWalletAddress.value : undefined
    })

    const safeTx = txResponse.data?.safeTx
    if (!safeTx) {
      throw new Error('獲取交易信息失敗')
    }

    // 2. 调用 MetaMask 签名
    const { signature } = await signSafeTxWithMetaMask(txResponse.data.safeTx!, txResponse.data.multisigAddress || SAFE_PROXY_ADDRESS)

    // 3. 创建发行工单
    await api.tokens.ordersCreate(tokenId, {
      type: issuanceType.value,
      amount: issuanceAmount.value,
      walletAddress: issuanceWalletAddress.value,
      signature,
      unsignedTx: JSON.stringify(safeTx),
      fromWalletAddress: issuanceType.value === 'BURN' ? issuanceWalletAddress.value : undefined
    })

    toast('創建發行工單成功')
    issueOpen.value = false
    // 重置表单
    issuanceType.value = 'MINT'
    issuanceAmount.value = ''
    issuanceWalletAddress.value = ''
    issuanceAmountError.value = ''
    issuanceWalletAddressError.value = ''
    issuanceAmountTouched.value = false
    issuanceWalletAddressTouched.value = false
    // 重新加载详情
    await loadTokenDetail()
  } catch (error: any) {
    console.error('Failed to create issuance:', error)
    toast({ message: error?.message || '創建發行工單失敗', type: 'error' })
  } finally {
    issuanceLoading.value = false
  }
}
</script>

<template>
  <div v-if="loading"
       class="space-y-6">
    <header class="h-16 bg-white px-8 flex items-center sticky top-0 z-40 border-b border-slate-200">
      <h2 class="text-lg font-bold text-slate-800">{{ $t('token.detail.title') }}</h2>
    </header>
    <div class="px-8 py-12 text-center text-slate-500">載入中...</div>
  </div>

  <div v-else-if="!selectedToken"
       class="space-y-6">
    <header class="h-16 bg-white px-8 flex items-center sticky top-0 z-40 border-b border-slate-200">
      <h2 class="text-lg font-bold text-slate-800">{{ $t('token.detail.title') }}</h2>
    </header>
    <div class="px-8 py-12 text-center text-slate-500">
      {{ $t('token.detail.notFound') }}
      <div class="mt-4">
        <button type="button"
                class="text-[var(--primary)] hover:underline"
                @click="goBack">{{
                  $t('token.detail.backToList') }}</button>
      </div>
    </div>
  </div>

  <div v-else
       class="space-y-6">
    <header class="h-16 bg-white px-8 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200">
      <div class="flex items-center gap-3">
        <RouterLink to="/token-list"
                    class="text-lg font-bold text-slate-800 hover:text-slate-900">
          {{ $t('nav.token') }}
        </RouterLink>
        <span class="text-lg font-bold text-slate-400">/</span>
        <span class="text-lg font-bold text-slate-800">{{ selectedToken.tokenName }}</span>
      </div>

      <Button v-perms="TOKEN_PERMISSIONS.MANAGE"
              @click="issueOpen = true">
        {{ $t('token.detail.issueManagement') }}
      </Button>
    </header>

    <div class="px-8">
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="list-title-bar">
          <div class="flex items-center gap-3">
            <Coins class="text-primary scale-x-[-1]" />
            <h3 class="list-title">{{ selectedToken.tokenName }}</h3>
          </div>
        </div>

        <div class="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="space-y-4">
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ $t('token.detail.field.name') }}</div>
              <div class="text-sm font-semibold text-slate-700">{{ selectedToken.tokenName }}</div>
            </div>
            <div class="space-y-1">
              <div class="text-xs text-slate-500">Symbol</div>
              <div class="text-sm font-semibold text-slate-700">{{ selectedToken.tokenSymbol }}</div>
            </div>
          </div>

          <div class="space-y-4">
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ $t('token.detail.field.issued') }}</div>
              <div class="text-sm font-semibold text-slate-700">{{ formatNumber(selectedToken.totalSupply || 0) }}
              </div>
            </div>
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ $t('token.detail.field.type') }}</div>
              <div class="text-sm font-semibold text-slate-700">{{ tokenTypeLabel(selectedToken.tokenType) }}</div>
            </div>
          </div>

          <div class="space-y-4">
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ $t('token.detail.field.contract') }}</div>
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-slate-700 font-mono break-all">
                  {{ formatAddress(selectedToken.contractAddress)
                    || '-' }}
                </span>
                <CopyButton v-if="selectedToken.contractAddress"
                            :text="selectedToken.contractAddress" />
              </div>
            </div>
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ $t('token.detail.field.createdAt') }}</div>
              <div class="text-sm font-semibold text-slate-700">{{ formatDateHK(selectedToken.createdAt) }}</div>
            </div>
          </div>

          <div class="space-y-4">
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ $t('token.detail.field.audit') }}</div>
              <span v-if="!selectedToken.auditReportUrl"
                    class="text-sm text-slate-400">{{ $t('common.none') }}</span>
              <a v-else
                 class="text-sm font-semibold text-slate-900 hover:text-[var(--primary)]"
                 :href="selectedToken.auditReportUrl"
                 target="_blank"
                 rel="noreferrer">
                {{ $t('common.view') }}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="page-container">
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="list-title-bar">
          <h3 class="list-title">{{ $t('token.history.title') }}</h3>
        </div>

        <DataTable :data="tokenHistory"
                   :columns="historyColumns"
                   :empty-text="$t('token.history.empty')"
                   row-key="orderId">
          <!-- 状态列 -->
          <template #cell-status="{ row }">
            <span class="px-2 py-1 rounded-full text-xs font-semibold"
                  :class="getApprovalStatusTagClass(row.status)">
              {{ t(getApprovalStatusI18nKey(row.status)) }}
            </span>
          </template>

          <!-- 操作列 -->
          <template #cell-action="{ row }">
            <a v-if="row.txUrl"
               class="text-sm font-medium text-slate-900 hover:text-[var(--primary)] hover:bg-slate-100 h-8 px-3 rounded inline-flex items-center transition-colors"
               :href="row.txUrl"
               target="_blank"
               rel="noreferrer">
              {{ $t('common.view') }}
            </a>
            <span v-else
                  class="text-sm font-medium text-slate-400">-</span>
          </template>
        </DataTable>
      </div>
    </div>
    <Modal v-model:open="issueOpen"
           :title="t('token.detail.issueManagement')">
      <div class="px-5 py-4 space-y-4">
        <!-- 操作类型选择 -->
        <div class="space-y-2">
          <div class="text-sm font-medium text-slate-700">類型 <span class="text-red-500">*</span></div>
          <div class="flex gap-3">
            <Button v-perms="TOKEN_PERMISSIONS.MINT_CREATE"
                    variant="outline"
                    :class="mintButtonClass"
                    @click="issuanceType = 'MINT'">
              <span :class="mintRadioClass">
                <span v-if="issuanceType === 'MINT'"
                      class="w-2.5 h-2.5 rounded-full bg-slate-900" />
              </span>
              <span>鑄造</span>
            </Button>

            <Button v-perms="TOKEN_PERMISSIONS.BURN_CREATE"
                    variant="outline"
                    :class="burnButtonClass"
                    @click="issuanceType = 'BURN'">
              <span :class="burnRadioClass">
                <span v-if="issuanceType === 'BURN'"
                      class="w-2.5 h-2.5 rounded-full bg-slate-900" />
              </span>
              <span>銷毀</span>
            </Button>
          </div>
        </div>

        <!-- 接收地址（仅铸造时显示） -->
        <div v-if="issuanceType === 'MINT'"
             class="space-y-2">
          <div class="text-sm font-medium text-slate-700">接收地址 <span class="text-red-500">*</span></div>
          <CustomSelect v-model="issuanceWalletAddress"
                        :options="receiverAddressOptions"
                        placeholder="请选择接收钱包地址"
                        :class="issuanceWalletAddressTouched && issuanceWalletAddressError ? 'border-red-500' : ''" />

          <p v-if="issuanceWalletAddressTouched && issuanceWalletAddressError"
             class="text-xs text-red-600 mt-1">
            {{ issuanceWalletAddressError }}
          </p>
        </div>

        <!-- 销毁地址（仅销毁时显示） -->
        <div v-else
             class="space-y-2">
          <div class="text-sm font-medium text-slate-700">銷毀地址 <span class="text-red-500">*</span></div>
          <CustomSelect v-model="issuanceWalletAddress"
                        :options="burnAddressOptions"
                        placeholder="請選擇銷毀地址"
                        :class="issuanceWalletAddressTouched && issuanceWalletAddressError ? 'border-red-500' : ''" />

          <p v-if="issuanceWalletAddressTouched && issuanceWalletAddressError"
             class="text-xs text-red-600 mt-1">
            {{ issuanceWalletAddressError }}
          </p>
        </div>

        <!-- 金额 -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <div class="text-sm font-medium text-slate-700">{{ t('token.history.table.amount') }} <span
                    class="text-red-500">*</span></div>
            <div v-if="issuanceType === 'BURN' && currentBurnAddressBalance"
                 class="text-xs text-slate-500">
              餘額: <span class="font-semibold text-slate-700">{{ formatNumber(currentBurnAddressBalance) }}</span>
            </div>
          </div>
          <DecimalInput v-model="issuanceAmount"
                        placeholder="請輸入數量"
                        :max="currentBurnAddressBalance"
                        :class="['bg-slate-50', issuanceAmountTouched && issuanceAmountError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                        @blur="handleIssuanceAmountBlur" />
          <p v-if="issuanceAmountTouched && issuanceAmountError"
             class="text-xs text-red-600 mt-1">
            {{ issuanceAmountError }}
          </p>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <Button variant="outline"
                  @click="issueOpen = false">{{ $t('common.cancel') }}</Button>
          <Button :disabled="issuanceLoading || !issuanceAmount || !issuanceWalletAddress || !!issuanceAmountError || !!issuanceWalletAddressError"
                  @click="submitIssuance">
            {{ issuanceLoading ? '提交中...' : $t('common.confirm') }}
          </Button>
        </div>
      </div>
    </Modal>

  </div>
</template>

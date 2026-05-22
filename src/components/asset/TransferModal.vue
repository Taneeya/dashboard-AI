<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import Modal from '../ui/Modal.vue'
import Button from '../ui/Button.vue'
import CustomSelect from '../ui/CustomSelect.vue'
import type { TokenType } from '../../types/asset'
import { toast } from '../../composables/useToast'
import { getContacts, createTokenOrder } from '../../services/asset/api'
import { getUnsignedTxAndSign } from '../../utils/metamask'
import { validateRequired, validateTransferAmount } from '../../utils/validation'
import DecimalInput from '../ui/DecimalInput.vue'
import { formatNumber } from '@/lib/format'

type AddressOption = {
  id: string
  name: string
  address: string
  type: 'multisig' | 'distribution'
}

const addressOptions = ref<AddressOption[]>([])

const tokenPricesUSD: Record<string, number> = {
  ArbitrumETH: 2500,
  GMHT: 0.85,
  GMT: 1.2,
  GMW: 0.95,
}

const USD_TO_HKD = 7.8

const props = defineProps<{
  open: boolean
  selectedToken: TokenType
  availableBalance: number
  tokenId?: number
  fromAddress?: string
}>()

const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

const toAddressId = ref('')
const amount = ref('')
const submitting = ref(false)

// 验证错误状态
const toAddressIdError = ref('')
const amountError = ref('')

// 触摸状态
const toAddressIdTouched = ref(false)
const amountTouched = ref(false)

const fiatValueHKD = computed(() => {
  const num = Number(amount.value) || 0
  const price = tokenPricesUSD[props.selectedToken] || 0
  return num * price * USD_TO_HKD
})

const groupedOptions = computed(() => {
  const multisig = addressOptions.value.filter((o) => o.type === 'multisig')
  const distribution = addressOptions.value.filter((o) => o.type === 'distribution')
  return { multisig, distribution }
})

// 下拉选择器的分组选项
const selectGroups = computed(() => {
  const groups = []

  // 过滤掉与 fromAddress 相同的地址
  const filteredMultisig = groupedOptions.value.multisig.filter(
    o => o.address !== props.fromAddress
  )
  const filteredDistribution = groupedOptions.value.distribution.filter(
    o => o.address !== props.fromAddress
  )

  if (filteredMultisig.length > 0) {
    groups.push({
      label: '多簽錢包',
      options: filteredMultisig.map(o => ({
        label: o.name,
        value: o.id,
        address: o.address
      }))
    })
  }

  if (filteredDistribution.length > 0) {
    groups.push({
      label: '分發合約',
      options: filteredDistribution.map(o => ({
        label: o.name,
        value: o.id,
        address: o.address
      }))
    })
  }

  return groups
})

// 加载联系人列表
async function loadContacts() {
  const result = await getContacts()
  if (result.ok && result.data) {
    const options: AddressOption[] = []

    if (result.data.multisigWallets) {
      for (const wallet of result.data.multisigWallets) {
        options.push({
          id: wallet.address || '',
          name: wallet.name || '',
          address: wallet.address || '',
          type: 'multisig'
        })
      }
    }

    if (result.data.distributions) {
      for (const dist of result.data.distributions) {
        options.push({
          id: dist.address || '',
          name: dist.name || '',
          address: dist.address || '',
          type: 'distribution'
        })
      }
    }

    addressOptions.value = options
  }
}

// 验证函数
function validateToAddressId() {
  const result = validateRequired(toAddressId.value, '收款地址')
  toAddressIdError.value = result.valid ? '' : result.error || ''
}

function validateAmountField() {
  const result = validateTransferAmount(amount.value, props.availableBalance)
  amountError.value = result.valid ? '' : result.error || ''
}

// 失焦处理
function handleToAddressIdBlur() {
  toAddressIdTouched.value = true
  validateToAddressId()
}

function handleAmountBlur() {
  amountTouched.value = true
  validateAmountField()
}

// 监听输入变化
watch(toAddressId, () => {
  if (toAddressIdTouched.value) validateToAddressId()
})

watch(amount, () => {
  if (amountTouched.value) validateAmountField()
})

function reset() {
  toAddressId.value = ''
  amount.value = ''
  toAddressIdError.value = ''
  amountError.value = ''
  toAddressIdTouched.value = false
  amountTouched.value = false
}

function close() {
  emit('update:open', false)
}

async function submit() {
  // 标记所有字段为已触摸并执行验证
  toAddressIdTouched.value = true
  amountTouched.value = true

  validateToAddressId()
  validateAmountField()

  // 检查验证是否通过
  if (toAddressIdError.value || amountError.value) {
    return
  }

  if (!props.tokenId) {
    toast('缺少代币信息')
    return
  }

  const targetAddress = addressOptions.value.find(o => o.id === toAddressId.value)?.address
  if (!targetAddress) {
    toast('无效的收款地址')
    return
  }

  submitting.value = true

  try {
    
    // 1. 获取未签名交易并通过 MetaMask 签名
    const { signature, unsignedTx } = await getUnsignedTxAndSign(
      props.tokenId, {
      walletAddress: targetAddress,
      type: 'TRANSFER',
      amount: amount.value,
      fromWalletAddress: props.fromAddress
    } )

    // 2. 创建转账订单
    const orderResult = await createTokenOrder(props.tokenId, {
      type: 'TRANSFER',
      amount: amount.value,
      walletAddress: targetAddress,
      unsignedTx,
      signature,
      fromWalletAddress: props.fromAddress
    })

    if (orderResult.ok) {
      toast('转账申请已提交，等待审批')
      close()
      reset()
    } else {
      toast(orderResult.message)
    }
  } catch (error: any) {
    toast(error?.message || '提交失败')
  } finally {
    submitting.value = false
  }
}

watch(
  () => props.open,
  (v) => {
    if (!v) reset()
  },
)

onMounted(() => {
  loadContacts()
})
</script>

<template>
  <Modal :open="open"
         :title="$t('asset.action.transfer')"
         class="max-w-[560px]"
         @update:open="(v) => emit('update:open', v)">
    <div class="space-y-5">
      <div class="space-y-2">
        <div class="text-sm font-semibold text-slate-700">收款地址 <span class="text-red-500">*</span></div>
        <CustomSelect v-model="toAddressId"
                      :groups="selectGroups"
                      placeholder="请选择收款地址"
                      :class="toAddressIdTouched && toAddressIdError ? 'border-red-500' : ''"
                      @blur="handleToAddressIdBlur" />
        <p v-if="toAddressIdTouched && toAddressIdError"
           class="text-xs text-red-600 mt-1">{{ toAddressIdError }}</p>
      </div>

      <div class="space-y-2">
        <div class="text-sm font-semibold text-slate-700">代币</div>
        <div
             class="w-full h-11 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 flex items-center">
          {{ selectedToken }}
        </div>
      </div>

      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <div class="text-sm font-semibold text-slate-700">数额 <span class="text-red-500">*</span></div>
          <div class="text-xs text-slate-500">可用: {{ formatNumber(availableBalance) }} {{ selectedToken }}</div>
        </div>

        <div class="relative">
          <DecimalInput v-model="amount"
                        placeholder="请输入转账金额"
                        :max="formatNumber(availableBalance)"
                        :error="amountTouched && !!amountError"
                        @blur="handleAmountBlur" />
          <span class="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
            {{ selectedToken }}
          </span>
        </div>
        <p v-if="amountTouched && amountError"
           class="text-xs text-red-600 mt-1">{{ amountError }}</p>

        <p v-if="fiatValueHKD > 0 && !amountError"
           class="text-xs text-slate-500">
          ≈ {{ fiatValueHKD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }} HKD
        </p>
      </div>

      <div class="flex justify-end gap-3 pt-2">
        <Button variant="outline"
                @click="close"
                :disabled="submitting">取消</Button>
        <Button @click="submit"
                :disabled="submitting || !!toAddressIdError || !!amountError">{{ submitting ? '提交中...' : '提交'
                }}</Button>
      </div>
    </div>
  </Modal>
</template>

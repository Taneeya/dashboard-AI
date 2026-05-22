<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Modal from '../ui/Modal.vue'
import Button from '../ui/Button.vue'
import Input from '../ui/Input.vue'
import DecimalInput from '../ui/DecimalInput.vue'
import type { DistributionPool, DistributionUser, TokenType } from '../../types/asset'
import { toast } from '../../composables/useToast'
import { api } from '../../api/client'
import DateInput from '../ui/DateInput.vue'
import type {
  ModelDistributionQueue,
  ControllerCreateDistributionRequest,
} from '../../api/index'
import { signSafeTxWithMetaMask } from '../../utils/metamask'
import {
  validateUserAddress,
  validateAmount,
  validateRequired,
  validatePositiveInteger,
} from '../../utils/validation'
import { X } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import { downloadTaskQueueExcel } from '../../lib/taskQueueExcel'

const { t } = useI18n()

const props = defineProps<{
  open: boolean
  pool: DistributionPool | null
  selectedToken: TokenType
  tokenId?: number
  item?: DistributionPool
}>()

const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

const targetType = ref<'queue' | 'users'>('queue')
const selectedQueue = ref('')
const users = ref<DistributionUser[]>([{ id: '1', address: '', amount: 0 }])

const startDate = ref('')
const unlockPeriod = ref('')
const unlockTimes = ref('')

// 验证错误状态
const selectedQueueError = ref('')
const usersErrors = ref<Record<string, { addressError: string; amountError: string; addressTouched: boolean; amountTouched: boolean }>>({
  '1': { addressError: '', amountError: '', addressTouched: false, amountTouched: false }
})
const startDateError = ref('')
const unlockPeriodError = ref('')
const unlockTimesError = ref('')

// 触摸状态
const selectedQueueTouched = ref(false)
const startDateTouched = ref(false)
const unlockPeriodTouched = ref(false)
const unlockTimesTouched = ref(false)

// 根据分发池的合约类型自动确定分发类型（只读）
const distributionType = computed<'instant' | 'locked'>(() => {
  if (!props.pool || props.pool.type !== 'distribution') {
    return 'instant'
  }
  // VEST = 锁仓分发, DISTRIBUTOR = 即时分发
  return props.pool.distributionType === 'VEST' ? 'locked' : 'instant'
})

// 任务队列列表
const taskQueueList = ref<ModelDistributionQueue[]>([])
const loadingQueues = ref(false)

// 获取任务队列列表
async function fetchTaskQueues() {

  console.log("fetchTaskQueues:", props.item);

  loadingQueues.value = true
  try {
    const response = await api.taskQueues.taskQueuesList({
      page: 1,
      pageSize: 100, // 获取足够多的队列
      tokenAddress: props.item?.contractAddress || '',
    })
    console.log('获取任務隊列:', response)
    if (response.status === 200 && response.data?.list) {
      taskQueueList.value = response.data.list

    } else {
      taskQueueList.value = []
      toast('獲取任務隊列失敗')
    }
  } catch (error) {
    console.error('Failed to fetch task queues:', error)
    taskQueueList.value = []
    toast('獲取任務隊列失敗')
  } finally {
    loadingQueues.value = false
  }
}

// 格式化时间显示（保持原时区）
function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '-'
  try {
    const [datePart, timePart] = dateStr.split('T')
    if (!datePart || !timePart) return dateStr

    // 提取时间部分（去掉毫秒和时区）
    let timeOnly = timePart.split('.')[0]
    if (!timeOnly) {
      timeOnly = timePart.split('+')[0] || timePart.split('-')[0] || timePart
    }

    const [hours, minutes] = timeOnly.split(':')
    if (!hours || !minutes) return dateStr
    return `${datePart} ${hours}:${minutes}`
  } catch {
    return dateStr
  }
}

// 下载任务队列详情
async function downloadQueueDetails(event: Event) {
  // 阻止事件冒泡，避免触发按钮的选择事件
  event.stopPropagation()

  // 从 DOM 元素上读取 queueId
  const target = event.currentTarget as HTMLElement
  const queueId = Number(target.dataset.queueId)

  if (!queueId) {
    toast('隊列 ID 不存在')
    return
  }

  try {
    await downloadTaskQueueExcel(queueId, undefined,{
      requester: api.taskQueues.exportList,
    })
    toast('下載成功')
  } catch (error: any) {
    console.error('Failed to download queue details:', error)
    toast(error?.message || '下載失敗')
  }
}

// 在模态框打开时获取任务队列
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen && targetType.value === 'queue') {
      fetchTaskQueues()
    }
  },
  { immediate: true }
)

async function addUser() {
  const newId = String(Date.now() + Math.random())
  users.value = [...users.value, { id: newId, address: '', amount: 0 }]
  // 为新用户初始化错误状态
  usersErrors.value[newId] = { addressError: '', amountError: '', addressTouched: false, amountTouched: false }

  // 等待 DOM 更新后，滚动到新用户并聚焦地址输入框
  await nextTick()
  const addressInput = document.querySelector(`[data-user-id="${newId}"] input[placeholder="0x..."]`) as HTMLInputElement
  if (addressInput) {
    addressInput.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    addressInput.focus()
  }
}

function removeUser(id: string) {
  if (users.value.length <= 1) return
  users.value = users.value.filter((u) => u.id !== id)
  // 删除对应的错误状态
  delete usersErrors.value[id]
}

// 验证函数
function validateSelectedQueue() {
  if (targetType.value === 'queue') {
    const result = validateRequired(selectedQueue.value, '任務隊列')
    selectedQueueError.value = result.valid ? '' : result.error || ''
  } else {
    selectedQueueError.value = ''
  }
}

function validateUserField(userId: string, field: 'address' | 'amount') {
  const user = users.value.find(u => u.id === userId)
  if (!user) return

  if (!usersErrors.value[userId]) {
    usersErrors.value[userId] = { addressError: '', amountError: '', addressTouched: false, amountTouched: false }
  }

  if (field === 'address') {
    const result = validateUserAddress(user.address)
    usersErrors.value[userId].addressError = result.valid ? '' : result.error || ''
  } else {
    const result = validateAmount(String(user.amount), true)
    usersErrors.value[userId].amountError = result.valid ? '' : result.error || ''
  }
}

function validateStartDate() {
  if (distributionType.value === 'locked') {
    const result = validateRequired(startDate.value, '起始時間')
    startDateError.value = result.valid ? '' : result.error || ''
  } else {
    startDateError.value = ''
  }
}

function validateUnlockPeriod() {
  if (distributionType.value === 'locked') {
    const result = validatePositiveInteger(unlockPeriod.value, '解鎖期')
    unlockPeriodError.value = result.valid ? '' : result.error || ''
  } else {
    unlockPeriodError.value = ''
  }
}

function validateUnlockTimes() {
  if (distributionType.value === 'locked') {
    const result = validatePositiveInteger(unlockTimes.value, '解鎖次數')
    unlockTimesError.value = result.valid ? '' : result.error || ''
  } else {
    unlockTimesError.value = ''
  }
}

// 失焦处理
function handleUserAddressBlur(userId: string) {
  if (usersErrors.value[userId]) {
    usersErrors.value[userId].addressTouched = true
  }
  validateUserField(userId, 'address')
}

function handleUserAmountBlur(userId: string) {
  if (usersErrors.value[userId]) {
    usersErrors.value[userId].amountTouched = true
  }
  validateUserField(userId, 'amount')
}

function handleUserAmountChange(_value: number, userId?: string) {
  if (!userId) return

  if (usersErrors.value[userId]?.amountTouched) {
    validateUserField(userId, 'amount')
  }
}

function handleUserAmountBlurWithId(userId?: string) {
  if (userId) {
    handleUserAmountBlur(userId)
  }
}

function handleUserAddressInput(userId: string) {
  if (usersErrors.value[userId]?.addressTouched) {
    validateUserField(userId, 'address')
  }
}

function handleStartDateBlur() {
  startDateTouched.value = true
  validateStartDate()
}

function handleUnlockPeriodBlur() {
  unlockPeriodTouched.value = true
  validateUnlockPeriod()
}

function handleUnlockTimesBlur() {
  unlockTimesTouched.value = true
  validateUnlockTimes()
}

// 监听变化
watch(selectedQueue, () => {
  if (selectedQueueTouched.value) validateSelectedQueue()
})

watch(startDate, () => {
  if (startDateTouched.value) validateStartDate()
})

watch(unlockPeriod, () => {
  if (unlockPeriodTouched.value) validateUnlockPeriod()
})

watch(unlockTimes, () => {
  if (unlockTimesTouched.value) validateUnlockTimes()
})

// 监听目标类型变化，重置验证并获取任务队列
watch(targetType, (newType) => {
  selectedQueueError.value = ''
  selectedQueueTouched.value = false
  // 切换到任务队列时，如果模态框是打开的，则获取数据
  if (newType === 'queue' && props.open && taskQueueList.value.length === 0) {
    fetchTaskQueues()
  }
})

// 监听分发类型变化，重置锁仓相关验证
watch(() => distributionType.value, () => {
  startDateError.value = ''
  unlockPeriodError.value = ''
  unlockTimesError.value = ''
  startDateTouched.value = false
  unlockPeriodTouched.value = false
  unlockTimesTouched.value = false
})

function reset() {
  targetType.value = 'queue'
  selectedQueue.value = ''
  users.value = [{ id: '1', address: '', amount: 0 }]
  startDate.value = ''
  unlockPeriod.value = ''
  unlockTimes.value = ''
  // 重置错误状态
  selectedQueueError.value = ''
  usersErrors.value = { '1': { addressError: '', amountError: '', addressTouched: false, amountTouched: false } }
  startDateError.value = ''
  unlockPeriodError.value = ''
  unlockTimesError.value = ''
  selectedQueueTouched.value = false
  startDateTouched.value = false
  unlockPeriodTouched.value = false
  unlockTimesTouched.value = false
}

function close() {
  emit('update:open', false)
}

function handleOpenChange(value: boolean) {
  emit('update:open', value)
}

const submitting = ref(false)

async function submit() {
  if (!props.pool) {
    toast(t('asset.distributionModal.toastNeedPool'))
    return
  }

  // 标记所有字段为已触摸并执行验证
  if (targetType.value === 'queue') {
    selectedQueueTouched.value = true
    validateSelectedQueue()
    if (selectedQueueError.value) return
  } else {
    // 验证所有用户
    for (const user of users.value) {
      const err = usersErrors.value[user.id] || (usersErrors.value[user.id] = { addressError: '', amountError: '', addressTouched: false, amountTouched: false })
      err.addressTouched = true
      err.amountTouched = true
      validateUserField(user.id, 'address')
      validateUserField(user.id, 'amount')
    }

    // 检查是否有错误
    const hasUserErrors = Object.values(usersErrors.value).some(
      (err) => err.addressError || err.amountError
    )
    if (hasUserErrors) {
      toast(t('asset.distributionModal.toastNeedUsers'))
      return
    }
  }

  if (distributionType.value === 'locked') {
    startDateTouched.value = true
    unlockPeriodTouched.value = true
    unlockTimesTouched.value = true

    validateStartDate()
    validateUnlockPeriod()
    validateUnlockTimes()

    if (startDateError.value || unlockPeriodError.value || unlockTimesError.value) {
      toast(t('asset.distributionModal.toastNeedLockedInfo'))
      return
    }
  }

  submitting.value = true
  try {
    // 1. 构建 unsigned-tx 请求参数
    const unsignedTxRequest: any = {
      distributionType: distributionType.value === 'instant' ? 'INSTANT' : 'VEST',
      targetType: targetType.value === 'queue' ? 'QUEUE' : 'USER',
    }

    // 如果有 tokenId，添加到请求中
    if (props.tokenId) {
      unsignedTxRequest.tokenId = props.tokenId
    }

    // 添加合约地址和合约类型（从分发池获取）
    if (props.pool && props.pool.type === 'distribution') {
      unsignedTxRequest.contractAddress = props.pool.address
      unsignedTxRequest.contractType = props.pool.distributionType || 'DISTRIBUTOR'
      // 使用多签钱包地址，而不是合约地址
      unsignedTxRequest.multisigAddress = props.pool.multisigWalletAddress || props.pool.address
    }

    // 如果是任务队列
    if (targetType.value === 'queue' && selectedQueue.value) {
      // 新版 API 使用 externalId 而不是 sourceQueueId
      unsignedTxRequest.externalId = selectedQueue.value
    }

    // 如果是用户列表
    if (targetType.value === 'users') {
      unsignedTxRequest.users = users.value.map((u) => {
        const amount = Number(u.amount)
        // 确保金额是有效的数字，且始终包含小数点
        // 如果是整数，转换为带 .0 的格式（例如 11 -> "11.0"）
        const amountStr = amount.toString()
        return {
          walletAddress: u.address,
          amount: amountStr.includes('.') ? amountStr : `${amountStr}.0`,
        }
      })
    }

    // 如果是锁仓分发，添加锁仓参数
    if (distributionType.value === 'locked') {
      // 将日期格式从 YYYY-MM-DD 转换为 YYYY-MM-DD HH:mm:ss
      unsignedTxRequest.startTime = startDate.value ? `${startDate.value} 00:00:00` : ''
      unsignedTxRequest.unlockDays = Number(unlockPeriod.value)
      unsignedTxRequest.unlockTimes = Number(unlockTimes.value)
    }

    // 2. 获取未签名交易
    const unsignedTxResponse = await api.distributions.unsignedTxCreate(unsignedTxRequest)

    if (!unsignedTxResponse.data?.safeTx) {
      throw new Error('獲取未簽名交易失敗')
    }

    if (!unsignedTxResponse.data?.taskNo) {
      throw new Error('未獲取到任務編號')
    }

    // 3. 使用 MetaMask 签名
    const { signature } = await signSafeTxWithMetaMask(
      unsignedTxResponse.data.safeTx,
      props.pool?.multisigWalletAddress || props.pool?.address
    )

    // 4. 构建最终提交请求（只需要 signature 和 taskNo）
    const request: ControllerCreateDistributionRequest = {
      signature,
      taskNo: unsignedTxResponse.data.taskNo,
    }

    // 5. 提交分发任务
    await api.distributions.distributionsCreate(request)
    toast(t('asset.distributionModal.toastSubmitted'))
    close()
    reset()
  } catch (error: any) {
    console.error('Failed to create distribution:', error)
    toast(error?.message || '提交失败，請稍後重試')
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
</script>

<template>
  <Modal :open="open"
         :title="t('asset.distributionModal.title')"
         class="max-w-[720px]"
         @update:open="handleOpenChange">
    <div class="space-y-6">
      <div v-if="!pool"
           class="text-sm text-slate-600">{{ t('asset.distributionModal.noPool') }}</div>

      <div class="space-y-2">
        <div class="text-sm font-semibold text-slate-700">{{ t('asset.distributionModal.token') }}</div>
        <div
             class="w-full h-10 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 flex items-center">
          {{ selectedToken }}
        </div>
      </div>

      <div class="space-y-2">
        <div class="text-sm font-semibold text-slate-700">{{ t('asset.distributionModal.targetType') }}</div>
        <div class="grid grid-cols-2 gap-3">
          <button type="button"
                  class="flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all"
                  :class="targetType === 'queue' ? 'border-[var(--primary)] bg-slate-50' : 'border-slate-200 bg-white hover:border-slate-300'"
                  @click="targetType = 'queue'">
            <span class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                  :class="targetType === 'queue' ? 'border-[var(--primary)]' : 'border-slate-300'">
              <span v-if="targetType === 'queue'"
                    class="w-2.5 h-2.5 rounded-full bg-[var(--primary)]" />
            </span>
            <span class="text-sm font-medium text-slate-700">{{ t('asset.distributionModal.target.queue') }}</span>
          </button>

          <button type="button"
                  class="flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all"
                  :class="targetType === 'users' ? 'border-[var(--primary)] bg-slate-50' : 'border-slate-200 bg-white hover:border-slate-300'"
                  @click="targetType = 'users'">
            <span class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                  :class="targetType === 'users' ? 'border-[var(--primary)]' : 'border-slate-300'">
              <span v-if="targetType === 'users'"
                    class="w-2.5 h-2.5 rounded-full bg-[var(--primary)]" />
            </span>
            <span class="text-sm font-medium text-slate-700">{{ t('asset.distributionModal.target.users') }}</span>
          </button>
        </div>
      </div>

      <!-- 分发类型（只读显示） -->
      <div class="space-y-2">
        <div class="text-sm font-semibold text-slate-700">{{ t('asset.distributionModal.distributionType') }}</div>
        <div
             class="w-full h-10 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 flex items-center">
          {{ distributionType === 'instant' ? t('asset.distributionType.instant') : t('asset.distributionType.vesting')
          }}
        </div>
      </div>

      <!-- 任务队列目标类型 -->
      <div v-if="targetType === 'queue'"
           class="space-y-3">
        <div class="space-y-2">
          <div class="text-sm font-semibold text-slate-700">{{ t('asset.distributionModal.queue') }} <span
                  class="text-red-500">*</span></div>

          <!-- 加载状态 -->
          <div v-if="loadingQueues"
               class="text-sm text-slate-500 py-4 text-center">
            加載中...
          </div>

          <!-- 任务队列列表 -->
          <div v-else-if="taskQueueList.length > 0"
               class="space-y-2 max-h-64 overflow-y-auto pr-1">
            <button v-for="queue in taskQueueList"
                    :key="queue.id"
                    type="button"
                    class="w-full text-left px-4 py-3 rounded-lg border-2 transition-all hover:border-slate-300"
                    :class="selectedQueue === queue.externalId ? 'border-[var(--primary)] bg-slate-50' : 'border-slate-200 bg-white'"
                    @click="selectedQueueTouched = true; selectedQueue = queue.externalId || ''; validateSelectedQueue()">
              <div class="flex items-start justify-between gap-2">
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-medium text-slate-700 mb-1">{{ queue.queueName }}</div>
                  <div class="text-xs text-slate-500">
                    生成時間：{{ formatDateTime(queue.generatedAt || queue.createdAt) }} |
                    人數：{{ queue.totalUsers || 0 }} |
                    金額：{{ formatNumber(queue.totalAmount || 0) }}
                  </div>
                </div>
                <button type="button"
                        class="flex-shrink-0 text-xs text-blue-600 hover:text-blue-700 hover:underline font-medium px-2 py-1"
                        :data-queue-id="queue.id"
                        @click="downloadQueueDetails">
                  {{ t('asset.distributionModal.downloadDetails') }}
                </button>
              </div>
            </button>
          </div>

          <!-- 无数据 -->
          <div v-else
               class="text-sm text-slate-500 py-4 text-center border-2 border-dashed border-slate-200 rounded-lg">
            暫無任務隊列
          </div>

          <p v-if="selectedQueueTouched && selectedQueueError"
             class="text-xs text-red-600 mt-1">{{ selectedQueueError }}</p>
        </div>

        <!-- 锁仓分发的参数（仅锁仓分发显示） -->
        <div v-if="distributionType === 'locked'"
             class="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ t('asset.distributionModal.locked.startTime') }} <span
                      class="text-red-500">*</span></div>
              <DateInput v-model="startDate"
                         type="date"
                         :class="['h-10', startDateTouched && startDateError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                         @blur="handleStartDateBlur" />
              <p v-if="startDateTouched && startDateError"
                 class="text-xs text-red-600 mt-1">{{ startDateError }}</p>
            </div>
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ t('asset.distributionModal.locked.unlockPeriodDays') }} <span
                      class="text-red-500">*</span></div>
              <Input v-model="unlockPeriod"
                     type="number"
                     min="1"
                     :placeholder="t('asset.distributionModal.locked.unlockPeriodPlaceholder')"
                     :class="['h-10', unlockPeriodTouched && unlockPeriodError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                     @blur="handleUnlockPeriodBlur" />
              <p v-if="unlockPeriodTouched && unlockPeriodError"
                 class="text-xs text-red-600 mt-1">{{ unlockPeriodError }}</p>
            </div>
          </div>
          <div class="space-y-1">
            <div class="text-xs text-slate-500">{{ t('asset.distributionModal.locked.unlockTimes') }} <span
                    class="text-red-500">*</span></div>
            <Input v-model="unlockTimes"
                   type="number"
                   min="1"
                   :placeholder="t('asset.distributionModal.locked.unlockTimesPlaceholder')"
                   :class="['h-10', unlockTimesTouched && unlockTimesError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                   @blur="handleUnlockTimesBlur" />
            <p v-if="unlockTimesTouched && unlockTimesError"
               class="text-xs text-red-600 mt-1">{{ unlockTimesError }}</p>
          </div>
        </div>
      </div>

      <!-- 用户列表目标类型 -->
      <div v-else
           class="space-y-3">
        <div class="flex items-center justify-between">
          <div class="text-sm font-semibold text-slate-700">{{ t('asset.distributionModal.users') }}</div>
          <Button variant="outline"
                  size="sm"
                  @click="addUser">{{ t('asset.distributionModal.addUser') }}</Button>
        </div>

        <div class="space-y-3 max-h-56 overflow-y-auto pr-1">
          <div v-for="u in users"
               :key="u.id"
               :data-user-id="u.id"
               class="rounded-lg border border-slate-200 p-4 bg-white flex items-center">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
              <div class="space-y-1">
                <div class="text-xs text-slate-500">{{ t('asset.distributionModal.userAddress') }} <span
                        class="text-red-500">*</span></div>
                <Input v-model="u.address"
                       placeholder="0x..."
                       :class="[usersErrors[u.id]?.addressTouched && usersErrors[u.id]?.addressError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                       @blur="handleUserAddressBlur(u.id)"
                       @input="handleUserAddressInput(u.id)" />
                <p v-if="usersErrors[u.id]?.addressTouched && usersErrors[u.id]?.addressError"
                   class="text-xs text-red-600">
                  {{ usersErrors[u.id]?.addressError }}
                </p>
              </div>
              <div class="space-y-1">
                <div class="text-xs text-slate-500">{{ t('asset.distributionModal.amount') }} <span
                        class="text-red-500">*</span>
                </div>
                <DecimalInput v-model="u.amount"
                              :placeholder="t('asset.distributionModal.amountPlaceholder')"
                              :class="[usersErrors[u.id]?.amountTouched && usersErrors[u.id]?.amountError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                              :data-id="u.id"
                              @change="handleUserAmountChange"
                              @blur="handleUserAmountBlurWithId" />
                <p v-if="usersErrors[u.id]?.amountTouched && usersErrors[u.id]?.amountError"
                   class="text-xs text-red-600">
                  {{ usersErrors[u.id]?.amountError }}
                </p>
              </div>
            </div>
            <div class="flex justify-end mt-3">
              <Button variant="ghost"
                      size="sm"
                      :disabled="users.length <= 1"
                      class="text-red-600 hover:bg-red-50"
                      @click="removeUser(u.id)">
                <X />
              </Button>
            </div>
          </div>
        </div>

        <!-- 锁仓分发的参数（仅锁仓分发显示） -->
        <div v-if="distributionType === 'locked'"
             class="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ t('asset.distributionModal.locked.startTime') }} <span
                      class="text-red-500">*</span></div>
              <DateInput v-model="startDate"
                         type="date"
                         :class="['h-10 ', startDateTouched && startDateError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                         @blur="handleStartDateBlur" />
              <p v-if="startDateTouched && startDateError"
                 class="text-xs text-red-600 mt-1">{{ startDateError }}</p>
            </div>
            <div class="space-y-1">
              <div class="text-xs text-slate-500">{{ t('asset.distributionModal.locked.unlockPeriodDays') }} <span
                      class="text-red-500">*</span></div>
              <Input v-model="unlockPeriod"
                     type="number"
                     min="1"
                     :placeholder="t('asset.distributionModal.locked.unlockPeriodPlaceholder')"
                     :class="['h-10', unlockPeriodTouched && unlockPeriodError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                     @blur="handleUnlockPeriodBlur" />
              <p v-if="unlockPeriodTouched && unlockPeriodError"
                 class="text-xs text-red-600 mt-1">{{ unlockPeriodError }}</p>
            </div>
          </div>
          <div class="space-y-1">
            <div class="text-xs text-slate-500">{{ t('asset.distributionModal.locked.unlockTimes') }} <span
                    class="text-red-500">*</span></div>
            <Input v-model="unlockTimes"
                   type="number"
                   min="1"
                   :placeholder="t('asset.distributionModal.locked.unlockTimesPlaceholder')"
                   :class="['h-10', unlockTimesTouched && unlockTimesError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
                   @blur="handleUnlockTimesBlur" />
            <p v-if="unlockTimesTouched && unlockTimesError"
               class="text-xs text-red-600 mt-1">{{ unlockTimesError }}</p>
          </div>
        </div>
      </div>

      <div class="flex justify-end gap-3 pt-2">
        <Button variant="outline"
                :disabled="submitting"
                @click="close">{{ t('common.cancel') }}</Button>
        <Button :disabled="!pool || submitting"
                @click="submit">
          {{ submitting ? '提交中...' : t('common.submit') }}
        </Button>
      </div>
    </div>
  </Modal>
</template>

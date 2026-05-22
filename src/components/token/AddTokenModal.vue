<script setup lang="ts">
// Vue 核心
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

// UI 组件
import Modal from '../ui/Modal.vue'
import Button from '../ui/Button.vue'
import Input from '../ui/Input.vue'

// 类型定义
import type { ControllerCreateTokenRequest } from '@/api'

// 工具函数和 API
import {
  validateTokenName,
  validateSymbol,
  validateContractAddress,
  validatePdfFile,
  trimValue,
  normalizeSpaces,
} from '../../utils/validation'
import { api } from '../../api/client'
import { toast } from '../../composables/useToast'
import { signSafeTxWithMetaMask } from '../../utils/metamask'

// ====== 类型定义 ======
/**
 * 表单数据 = 后端接口 + 前端文件对象
 */
type FormData = ControllerCreateTokenRequest & {
  auditReportFile: File | null
}

/**
 * 表单验证错误
 */
interface FormErrors {
  tokenName: string
  tokenSymbol: string
  contractAddress: string
  auditReport: string
}

/**
 * 字段触摸状态
 */
interface FormTouched {
  tokenName: boolean
  tokenSymbol: boolean
  contractAddress: boolean
  auditReport: boolean
}

// ====== Props & Emits ======
const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  success: [void]
}>()

// ====== Composables ======
const { t } = useI18n()

// ====== 响应式状态 ======
// 表单数据
const formData = ref<FormData>({
  tokenName: '',
  tokenSymbol: '',
  tokenType: 'UTILITY',
  contractAddress: '',
  auditReportUrl: '',
  auditReportFile: null,
})

// 表单错误
const formErrors = ref<FormErrors>({
  tokenName: '',
  tokenSymbol: '',
  contractAddress: '',
  auditReport: '',
})

// 字段触摸状态
const formTouched = ref<FormTouched>({
  tokenName: false,
  tokenSymbol: false,
  contractAddress: false,
  auditReport: false,
})

// 加载状态
const uploading = ref(false)
const submitting = ref(false)
const loadingSymbol = ref(false)

// ====== 计算属性 ======
/**
 * 表单是否可以提交
 */
const canSubmit = computed(() => {
  const hasRequiredFields = Boolean(
    formData.value.tokenName?.trim()
    && formData.value.tokenSymbol?.trim()
    && formData.value.contractAddress.trim()
    && formData.value.auditReportUrl,
  )

  const hasNoErrors = !formErrors.value.tokenName
    && !formErrors.value.tokenSymbol
    && !formErrors.value.contractAddress
    && !formErrors.value.auditReport

  const notBusy = !uploading.value && !submitting.value

  return hasRequiredFields && hasNoErrors && notBusy
})

/**
 * 审计报告上传区域的样式类
 */
const uploadAreaClass = computed(() => {
  if (uploading.value) {
    return 'border-blue-400 bg-blue-50 cursor-wait'
  }
  if (formTouched.value.auditReport && formErrors.value.auditReport) {
    return 'border-red-500 bg-red-50'
  }
  if (formData.value.auditReportUrl) {
    return 'border-green-400 bg-green-50'
  }
  return 'border-slate-300 bg-slate-50 hover:border-slate-400 cursor-pointer'
})

// ====== 表单验证 ======
/**
 * 验证代币名称
 */
function validateName(): void {
  const result = validateTokenName(formData.value.tokenName || '')
  formErrors.value.tokenName = result.valid ? '' : result.error || ''
}

/**
 * 验证代币符号
 */
function validateSymbolValue(): void {
  const result = validateSymbol(formData.value.tokenSymbol || '')
  formErrors.value.tokenSymbol = result.valid ? '' : result.error || ''
}

/**
 * 验证合约地址
 */
function validateAddress(): void {
  const result = validateContractAddress(formData.value.contractAddress)
  formErrors.value.contractAddress = result.valid ? '' : result.error || ''
}

/**
 * 验证所有字段
 */
function validateAllFields(): boolean {
  validateName()
  validateSymbolValue()
  validateAddress()

  // 检查审计报告
  if (!formData.value.auditReportUrl) {
    formErrors.value.auditReport = t('token.addModal.auditReportRequired')
    return false
  }

  return !formErrors.value.tokenName
    && !formErrors.value.tokenSymbol
    && !formErrors.value.contractAddress
    && !formErrors.value.auditReport
}

// ====== 事件处理 ======
/**
 * 处理名称失焦
 */
function handleNameBlur(): void {
  formTouched.value.tokenName = true
  validateName()
}

/**
 * 处理符号失焦
 */
function handleSymbolBlur(): void {
  formTouched.value.tokenSymbol = true
  // 自动规范化空格
  if (formData.value.tokenSymbol) {
    formData.value.tokenSymbol = normalizeSpaces(trimValue(formData.value.tokenSymbol))
  }
  validateSymbolValue()
}

/**
 * 从链上获取代币信息
 */
async function fetchTokenInfoFromChain(): Promise<void> {
  const address = formData.value.contractAddress.trim()
  if (!address) return

  try {
    loadingSymbol.value = true
    const response = await api.tokens.fetchFromChainList({
      contractAddress: address,
    })

    if (response.data) {
      const { tokenName, tokenSymbol, decimals, totalSupply } = response.data || {}

      // tokenName: 只有为空时才填充
      if (!formData.value.tokenName && tokenName) {
        formData.value.tokenName = tokenName
      }
      formData.value.tokenSymbol = tokenSymbol
      formData.value.decimals = decimals
      formData.value.totalSupply = totalSupply
    }
  }
  catch (error: any) {
    console.error('Failed to fetch token info from chain:', error)
    // 静默失败，不显示错误提示
    toast({ message: error.message, type: 'error' })
  } finally {
    loadingSymbol.value = false
  }
}

/**
 * 处理合约地址失焦
 */
async function handleAddressBlur(): Promise<void> {
  formTouched.value.contractAddress = true
  validateAddress()

  // 验证通过后，自动从链上获取代币信息
  if (!formErrors.value.contractAddress && formData.value.contractAddress.trim()) {
    await fetchTokenInfoFromChain()
  }
}

/**
 * 处理文件选择
 */
async function handleFileChange(event: Event): Promise<void> {
  const target = event.target as HTMLInputElement
  if (!target.files?.length) return

  const file = target.files[0]
  if (!file) return

  formData.value.auditReportFile = file
  formTouched.value.auditReport = true

  // 验证文件
  const validationResult = validatePdfFile(file)
  if (!validationResult.valid) {
    formErrors.value.auditReport = validationResult.error || ''
    return
  }

  // 开始上传
  formErrors.value.auditReport = ''
  uploading.value = true

  try {
    const response = await api.files.uploadCreate({
      file,
      businessType: 'audit_report',
    })

    const uploadData = response.data as { fileUrl?: string }

    if (!uploadData?.fileUrl) {
      throw new Error(t('token.addModal.uploadFailedNoUrl'))
    }

    formData.value.auditReportUrl = uploadData.fileUrl
    toast(t('token.addModal.uploadSuccess'))
  }
  catch (error: unknown) {
    console.error('Failed to upload audit report:', error)
    const message = error instanceof Error
      ? error.message
      : t('token.addModal.uploadFailed')

    formErrors.value.auditReport = message
    formData.value.auditReportFile = null
    formData.value.auditReportUrl = ''
    toast({ message, type: 'error' })
  }
  finally {
    uploading.value = false
    // 重置 input，允许重新选择同一文件
    target.value = ''
  }
}

/**
 * 重新上传文件
 */
function handleReupload(): void {
  formData.value.auditReportUrl = ''
  formData.value.auditReportFile = null
  formErrors.value.auditReport = ''
}

/**
 * 切换代币类型
 */
function handleTokenTypeChange(type: 'UTILITY' | 'SECURITY'): void {
  formData.value.tokenType = type
}

/**
 * 关闭弹窗
 */
function handleClose(): void {
  emit('update:open', false)
}

/**
 * 提交表单
 */
async function handleSubmit(): Promise<void> {
  // 防止重复提交
  if (submitting.value) return

  // 标记所有字段为已触摸
  formTouched.value = {
    tokenName: true,
    tokenSymbol: true,
    contractAddress: true,
    auditReport: true,
  }

  // 验证所有字段
  if (!validateAllFields()) return

  submitting.value = true

  try {
    // 步骤1: 获取未签名交易
    const unsignedTxResponse = await api.tokens.emptyUnsignedTxList()

    if (!unsignedTxResponse.data?.safeTx) {
      throw new Error(t('token.addModal.getUnsignedTxFailed'))
    }

    // 步骤2: MetaMask 签名
    await signSafeTxWithMetaMask(
      unsignedTxResponse.data.safeTx,
      unsignedTxResponse.data.multisigAddress,
    )

    const { auditReportFile, ...other } = formData.value || {}
    // 步骤3: 提交数据（直接使用后端接口格式）
    const submitData: ControllerCreateTokenRequest = {
      ...other,
      tokenName: trimValue(formData.value.tokenName || ''),
      tokenSymbol: normalizeSpaces(trimValue(formData.value.tokenSymbol || '')),
      tokenType: formData.value.tokenType,
      contractAddress: trimValue(formData.value.contractAddress),
      auditReportUrl: formData.value.auditReportUrl,
      chainId: '0',
    }
    await api.tokens.tokensCreate(submitData)

    emit('success')
  }
  catch (error: any) {
    console.error('Failed to prepare token creation:', error)
    const message = error.message || t('token.addModal.prepareFailed')
    toast({ message, type: 'error' })
  }
  finally {
    submitting.value = false
  }
}

/**
 * 重置表单
 */
function resetForm(): void {
  formData.value = {
    tokenName: '',
    tokenSymbol: '',
    tokenType: 'UTILITY',
    contractAddress: '',
    auditReportUrl: '',
    auditReportFile: null,
  }

  formErrors.value = {
    tokenName: '',
    tokenSymbol: '',
    contractAddress: '',
    auditReport: '',
  }

  formTouched.value = {
    tokenName: false,
    tokenSymbol: false,
    contractAddress: false,
    auditReport: false,
  }

  uploading.value = false
}

// ====== 监听 ======
/**
 * 监听弹窗打开状态，重置表单
 */
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      resetForm()
    }
  },
)

/**
 * 监听字段变化，实时验证
 */
watch(() => formData.value.tokenName, () => {
  if (formTouched.value.tokenName) validateName()
})

watch(() => formData.value.tokenSymbol, () => {
  if (formTouched.value.tokenSymbol) validateSymbolValue()
})

watch(() => formData.value.contractAddress, () => {
  if (formTouched.value.contractAddress) validateAddress()
})
</script>

<template>
  <Modal :open="open"
         :title="t('token.addModal.title')"
         @update:open="handleClose">
    <form class="space-y-5"
          @submit.prevent="handleSubmit">
      <!-- 代币名称 -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-slate-700">
          {{ t('token.addModal.name') }}
          <span class="text-red-500">*</span>
        </label>
        <Input v-model="formData.tokenName"
               :placeholder="t('token.addModal.namePlaceholder')"
               :class="[
                formTouched.tokenName && formErrors.tokenName
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                  : '',
              ]"
               @blur="handleNameBlur" />
        <p v-if="formTouched.tokenName && formErrors.tokenName"
           class="text-xs text-red-600 mt-1">
          {{ formErrors.tokenName }}
        </p>
      </div>

      <!-- 代币类型 -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-slate-700">
          {{ t('token.addModal.type') }}
          <span class="text-red-500">*</span>
        </label>
        <div class="flex gap-3">
          <button type="button"
                  class="flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all"
                  :class="formData.tokenType === 'UTILITY'
                    ? 'border-slate-900 bg-white'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                    "
                  @click="handleTokenTypeChange('UTILITY')">
            <span class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                  :class="formData.tokenType === 'UTILITY'
                    ? 'border-slate-900'
                    : 'border-slate-300'
                    ">
              <span v-if="formData.tokenType === 'UTILITY'"
                    class="w-2.5 h-2.5 rounded-full bg-slate-900" />
            </span>
            <span class="text-sm font-medium text-slate-700">
              {{ t('token.addModal.functional') }}
            </span>
          </button>

          <button type="button"
                  class="flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all"
                  :class="formData.tokenType === 'SECURITY'
                    ? 'border-slate-900 bg-white'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                    "
                  @click="handleTokenTypeChange('SECURITY')">
            <span class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                  :class="formData.tokenType === 'SECURITY'
                    ? 'border-slate-900'
                    : 'border-slate-300'
                    ">
              <span v-if="formData.tokenType === 'SECURITY'"
                    class="w-2.5 h-2.5 rounded-full bg-slate-900" />
            </span>
            <span class="text-sm font-medium text-slate-700">
              {{ t('token.addModal.security') }}
            </span>
          </button>
        </div>
      </div>

      <!-- 合约地址 -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-slate-700">
          {{ t('token.addModal.contractAddress') }}
          <span class="text-red-500">*</span>
        </label>
        <Input v-model="formData.contractAddress"
               :placeholder="t('token.addModal.contractAddressPlaceholder')"
               :class="[
                'font-mono',
                formTouched.contractAddress && formErrors.contractAddress
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                  : '',
              ]"
               @blur="handleAddressBlur" />
        <p v-if="formTouched.contractAddress && formErrors.contractAddress"
           class="text-xs text-red-600 mt-1">
          {{ formErrors.contractAddress }}
        </p>
      </div>

      <!-- 代币符号 -->
      <div class="space-y-2"
           v-loading="loadingSymbol">
        <label class="text-sm font-medium text-slate-700">
          {{ t('token.addModal.symbol') }}
        </label>
        <Input v-model="formData.tokenSymbol"
               disabled
               :placeholder="t('token.addModal.symbolPlaceholder')"
               :class="[
                formTouched.tokenSymbol && formErrors.tokenSymbol
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                  : '',
              ]"
               @blur="handleSymbolBlur" />
        <p v-if="formTouched.tokenSymbol && formErrors.tokenSymbol"
           class="text-xs text-red-600 mt-1">
          {{ formErrors.tokenSymbol }}
        </p>
      </div>

      <!-- 审计报告 -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-slate-700">
          {{ t('token.addModal.auditReport') }}
          <span class="text-red-500">*</span>
        </label>
        <div :class="[
          'relative border-2 border-dashed rounded-lg p-4 transition-colors',
          uploadAreaClass,
        ]">
          <input v-if="!uploading && !formData.auditReportUrl"
                 type="file"
                 accept=".pdf,application/pdf"
                 class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                 :disabled="uploading"
                 @change="handleFileChange">
            <div class="text-center">
              <div class="text-sm">
                <span v-if="uploading"
                      class="font-medium text-blue-700">
                  {{ t('token.addModal.uploading') }}
                </span>
                <span v-else-if="formData.auditReportUrl"
                      class="font-medium text-green-700">
                  ✓ {{ formData.auditReportFile?.name || t('token.addModal.uploaded') }}
                </span>
                <span v-else
                      class="font-medium text-slate-600">
                  {{ t('token.addModal.clickUpload') }}
                </span>
              </div>
              <div class="text-xs text-slate-500 mt-1">
                {{ t('token.addModal.uploadHint') }}
              </div>

              <!-- 重新上传按钮 -->
              <button v-if="formData.auditReportUrl && !uploading"
                      type="button"
                      class="mt-2 text-xs text-blue-600 hover:text-blue-700 underline"
                      @click.stop="handleReupload">
                {{ t('token.addModal.reupload') }}
              </button>
            </div>
        </div>
        <p v-if="formTouched.auditReport && formErrors.auditReport"
           class="text-xs text-red-600 mt-1">
          {{ formErrors.auditReport }}
        </p>
      </div>

      <!-- 操作按钮 -->
      <div class="flex justify-end gap-3 pt-2">
        <Button type="button"
                variant="outline"
                :disabled="submitting"
                @click="handleClose">
          {{ t('common.cancel') }}
        </Button>
        <Button type="submit"
                :disabled="!canSubmit"
                :loading="submitting">
          {{ submitting ? t('token.addModal.submitting') : t('common.confirm') }}
        </Button>
      </div>
    </form>
  </Modal>
</template>

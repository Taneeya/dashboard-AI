<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Modal from '../ui/Modal.vue'
import Button from '../ui/Button.vue'
import Input from '../ui/Input.vue'
import { validateEmail, validateName, validateWalletAddress, trimValue, normalizeSpaces } from '../../utils/validation'
import { debounce } from '../../utils/index'
import { UserRoleEnum, AssignableRoleList } from '../../enums/account/userRoleEnum'

const { t } = useI18n()

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'submit', data: { email: string; name: string; walletAddress: string; role: UserRoleEnum }): void
}>()

const email = ref<string>('')
const name = ref<string>('')
const walletAddress = ref<string>('')
const role = ref<UserRoleEnum>(UserRoleEnum.TOKEN_MANAGER)

// 错误状态
const emailError = ref<string>('')
const nameError = ref<string>('')
const walletAddressError = ref<string>('')

// 触摸状态（用于判断是否显示错误）
const emailTouched = ref<boolean>(false)
const nameTouched = ref<boolean>(false)
const walletAddressTouched = ref(false)

// 中文输入法状态
const isComposingName = ref(false)
const isComposingWalletAddress = ref(false)

const canSubmit = computed(() => {
  return Boolean(
    email.value.trim() &&
    name.value.trim() &&
    walletAddress.value.trim() &&
    !emailError.value &&
    !nameError.value &&
    !walletAddressError.value
  )
})

// 验证电邮
function validateEmailField() {
  const result = validateEmail(email.value)
  emailError.value = result.valid ? '' : result.error || ''
}

// 验证姓名
function validateNameField() {
  const result = validateName(name.value)
  nameError.value = result.valid ? '' : result.error || ''
}

// 验证钱包地址
function validateWalletAddressField() {
  const result = validateWalletAddress(walletAddress.value)
  walletAddressError.value = result.valid ? '' : result.error || ''
}

// 输入框失焦时触发验证
function handleEmailBlur() {
  emailTouched.value = true
  validateEmailField()
}

function handleNameCompositionStart() {
  isComposingName.value = true
}

function handleNameCompositionEnd(event: Event) {
  isComposingName.value = false
  // 输入法结束后立即过滤
  handleNameInput(event)
}

function handleNameInput(event: Event) {
  // 如果正在使用输入法，不过滤
  if (isComposingName.value) return

  const input = event.target as HTMLInputElement
  // 实时过滤：只保留中文、英文、空格
  const filtered = input.value.replace(/[^\u4e00-\u9fa5a-zA-Z\s]/g, '')
  if (filtered !== input.value) {
    name.value = filtered
    input.value = filtered
  }
}

function handleWalletAddressCompositionStart() {
  isComposingWalletAddress.value = true
}

function handleWalletAddressCompositionEnd(event: Event) {
  isComposingWalletAddress.value = false
  // 输入法结束后立即过滤
  handleWalletAddressInput(event)
}

function handleNameBlur() {
  nameTouched.value = true
  // 自动规范化空格
  if (name.value) {
    name.value = normalizeSpaces(trimValue(name.value))
  }
  validateNameField()
}

function handleWalletAddressInput(event: Event) {
  // 如果正在使用输入法，不过滤
  if (isComposingWalletAddress.value) return

  const input = event.target as HTMLInputElement
  let value = input.value

  // 只保留十六进制字符（0-9, a-f, A-F）和开头的 0x
  if (value.startsWith('0x') || value.startsWith('0X')) {
    // 保留 0x 前缀，过滤后面的内容
    const prefix = value.substring(0, 2)
    const rest = value.substring(2).replace(/[^0-9a-fA-F]/g, '')
    value = prefix + rest
  } else if (value.startsWith('0')) {
    // 如果只输入了 0，保留
    value = value.replace(/[^0xX]/g, '')
  } else {
    // 其他情况只保留十六进制字符
    value = value.replace(/[^0-9a-fA-Fx]/g, '')
  }

  // 限制最大长度42
  if (value.length > 42) {
    value = value.substring(0, 42)
  }

  if (value !== input.value) {
    walletAddress.value = value
    input.value = value
  }
}

function handleWalletAddressBlur() {
  walletAddressTouched.value = true
  validateWalletAddressField()
}

// 监听输入变化，实时验证（仅在触摸后）
watch(email, () => {
  if (emailTouched.value) validateEmailField()
})

watch(name, () => {
  if (nameTouched.value) validateNameField()
})

watch(walletAddress, () => {
  if (walletAddressTouched.value) validateWalletAddressField()
})

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    email.value = ''
    name.value = ''
    walletAddress.value = ''
    role.value = UserRoleEnum.TOKEN_MANAGER
    // 重置错误和触摸状态
    emailError.value = ''
    nameError.value = ''
    walletAddressError.value = ''
    emailTouched.value = false
    nameTouched.value = false
    walletAddressTouched.value = false
  },
)

const submit = debounce(function () {
  // 标记所有字段为已触摸
  emailTouched.value = true
  nameTouched.value = true
  walletAddressTouched.value = true

  // 执行验证
  validateEmailField()
  validateNameField()
  validateWalletAddressField()

  if (!canSubmit.value) return

  emit('submit', {
    email: trimValue(email.value),
    name: normalizeSpaces(trimValue(name.value)),
    walletAddress: trimValue(walletAddress.value),
    role: role.value,
  })
})
</script>

<template>
  <Modal :open="open"
         :title="t('account.add.title')"
         @update:open="(v) => emit('update:open', v)">
    <div class="space-y-5">
      <div class="space-y-2">
        <div class="text-sm font-medium text-slate-700">{{ t('account.add.email') }} <span class="text-red-500">*</span>
        </div>
        <Input v-model="email"
               type="email"
               :placeholder="t('account.add.emailPlaceholder')"
               :class="['bg-slate-50', emailTouched && emailError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
               @blur="handleEmailBlur" />
        <p v-if="emailTouched && emailError"
           class="text-xs text-red-600 mt-1">{{ emailError }}</p>
      </div>

      <div class="space-y-2">
        <div class="text-sm font-medium text-slate-700">{{ t('account.add.name') }} <span class="text-red-500">*</span>
        </div>
        <Input v-model="name"
               type="text"
               :maxlength="20"
               :placeholder="t('account.add.namePlaceholder')"
               :class="['bg-slate-50', nameTouched && nameError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
               @compositionstart="handleNameCompositionStart"
               @compositionend="handleNameCompositionEnd"
               @input="handleNameInput"
               @blur="handleNameBlur" />
        <p v-if="nameTouched && nameError"
           class="text-xs text-red-600 mt-1">{{ nameError }}</p>
      </div>

      <div class="space-y-2">
        <div class="text-sm font-medium text-slate-700">{{ t('account.add.walletAddress') }} <span
                class="text-red-500">*</span></div>
        <Input v-model="walletAddress"
               type="text"
               :maxlength="42"
               :placeholder="t('account.add.walletAddressPlaceholder')"
               :class="['bg-slate-50 font-mono', walletAddressTouched && walletAddressError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '']"
               @compositionstart="handleWalletAddressCompositionStart"
               @compositionend="handleWalletAddressCompositionEnd"
               @input="handleWalletAddressInput"
               @blur="handleWalletAddressBlur" />
        <p v-if="walletAddressTouched && walletAddressError"
           class="text-xs text-red-600 mt-1">{{ walletAddressError }}</p>
      </div>

      <div class="space-y-2">
        <div class="text-sm font-medium text-slate-700">{{ t('account.add.permission') }} <span
                class="text-red-500">*</span></div>
        <div class="flex gap-3">
          <button v-for="item in AssignableRoleList"
                  :key="item.value"
                  type="button"
                  class="flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all"
                  :class="role === item.value ? 'border-slate-900 bg-white' : 'border-slate-200 bg-white hover:border-slate-300'"
                  @click="role = item.value">
            <span class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                  :class="role === item.value ? 'border-slate-900' : 'border-slate-300'">
              <span v-if="role === item.value"
                    class="w-2.5 h-2.5 rounded-full bg-slate-900" />
            </span>
            <span class="text-sm font-medium text-slate-700">{{ t(item.labelKey) }}</span>
          </button>
        </div>
      </div>

      <div class="flex justify-end gap-3 pt-2">
        <Button variant="outline"
                @click="emit('update:open', false)">{{ t('common.cancel') }}</Button>
        <Button :disabled="!canSubmit"
                @click="submit">{{ t('common.confirm') }}</Button>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { computed, ref, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-vue-next'
import Button from '../../components/ui/Button.vue'
import Input from '../../components/ui/Input.vue'
import PasswordRequirements from '../../components/auth/PasswordRequirements.vue'
import { toast } from '../../composables/useToast'
import { loginWithEmailPassword } from '../../services/auth/api'
import { api } from '../../api/client'
import { i18n } from '../../i18n'
import { passwordEncryptor } from '../../utils/crypto'
import { hasInvalidChars, passwordRequirements, validatePassword } from '../../services/auth/password'
import { handlePasswordPaste } from '../../utils/password'

const router = useRouter()
const route = useRoute()

// 页面模式：'login' | 'forgot' | 'reset'
const mode = ref<'login' | 'forgot' | 'reset'>('login')

// 登录表单
const email = ref('')
const password = ref('')
const error = ref('')
const isLoading = ref(false)
const showPassword = ref(false)

// 忘记密码表单
const forgotEmail = ref('')
const forgotError = ref('')
const forgotLoading = ref(false)
const forgotSuccess = ref(false)
const countdown = ref(0)
let countdownTimer: number | null = null

// 重置密码表单
const resetEmail = ref('')
const resetToken = ref('')
const verificationCode = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const resetError = ref('')
const resetLoading = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const isFormValid = computed(() => email.value.includes('@') && password.value.length >= 8)

// 重置密码表单验证（与 UpdatePasswordView.vue 保持一致）
const allMet = computed(() => passwordRequirements(newPassword.value).every((r) => r.met))

// 检查密码是否匹配（仅当两个密码都不为空时才显示提示）
const passwordMismatch = computed(() => {
  return confirmPassword.value && newPassword.value && confirmPassword.value !== newPassword.value
})

// 检查新密码是否包含非法字符
const hasInvalidCharsInNewPassword = computed(() => {
  return hasInvalidChars(newPassword.value)
})

const isResetFormValid = computed(() =>
  allMet.value &&
  !passwordMismatch.value &&
  !hasInvalidCharsInNewPassword.value &&
  newPassword.value &&
  confirmPassword.value
)

async function submit() {
  if (!isFormValid.value || isLoading.value) return

  error.value = ''
  isLoading.value = true

  try {
    const result = await loginWithEmailPassword(email.value, password.value)
    if (!result.ok) {
      error.value = result.message
      return
    }

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''

    // 根据 nextStep 跳转到对应页面
    switch (result.next) {
      case 'change-password':
        await router.push({ path: '/change-password', query: redirect ? { redirect } : undefined })
        break
      case 'setup-2fa':
        await router.push({ path: '/bind-2fa', query: redirect ? { redirect } : undefined })
        break
      case 'verify-2fa':
        await router.push({ path: '/verify-2fa', query: redirect ? { redirect } : undefined })
        break
      case 'completed':
      default:
        await router.replace(redirect || '/')
        toast('登入成功')
        break
    }
  } catch {
    error.value = String(i18n.global.t('auth.login.errorFailed'))
  } finally {
    isLoading.value = false
  }
}

// 切换到忘记密码页面
function switchToForgot() {
  mode.value = 'forgot'
  forgotEmail.value = email.value
  forgotError.value = ''
  forgotSuccess.value = false
  verificationCode.value = ''
  resetError.value = ''
  // 重置倒计时
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  countdown.value = 0
}

// 返回登录页面
function backToLogin() {
  mode.value = 'login'
  error.value = ''
  forgotEmail.value = ''
  verificationCode.value = ''
  forgotError.value = ''
  resetError.value = ''
  resetToken.value = ''
  resetEmail.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  // 清除倒计时
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  countdown.value = 0
}

// 发送忘记密码验证码
async function submitForgot() {
  if (!forgotEmail.value.includes('@') || forgotLoading.value || countdown.value > 0) return

  forgotError.value = ''
  forgotLoading.value = true
  forgotSuccess.value = false

  try {
    const response = await api.auth.forgotPasswordCreate({
      email: forgotEmail.value,
    })
    console.log("response.data?.sent",response.data)
    if (response.data?.sent) {
      forgotSuccess.value = true
      toast(String(i18n.global.t('auth.forgotPassword.codeSent')))
      // 启动60秒倒计时
      countdown.value = 60
      countdownTimer = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          if (countdownTimer) {
            clearInterval(countdownTimer)
            countdownTimer = null
          }
        }
      }, 1000)
    } else {
      forgotError.value = String(i18n.global.t('auth.forgotPassword.errorSendFailed'))
    }
  } catch (error: any) {
    forgotError.value = error?.message || String(i18n.global.t('auth.forgotPassword.errorSendFailed'))
  } finally {
    forgotLoading.value = false
  }
}

// 验证验证码（忘记密码页面提交）
async function verifyResetCode() {
  if (!forgotEmail.value.includes('@') || !verificationCode.value.trim() || resetLoading.value) return

  resetError.value = ''
  resetLoading.value = true

  try {
    // 调用验证验证码接口，获取 resetToken
    const response = await api.auth.verifyResetCodeCreate({
      email: forgotEmail.value,
      verificationCode: verificationCode.value,
    })

    if (response.data?.verified && response.data?.resetToken) {
      toast(String(i18n.global.t('auth.forgotPassword.successVerified')))
      // 保存 resetToken 和 email
      resetToken.value = response.data.resetToken
      resetEmail.value = forgotEmail.value
      // 清除倒计时
      if (countdownTimer) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
      countdown.value = 0
      // 切换到重置密码页面
      mode.value = 'reset'
      // 清空密码字段
      newPassword.value = ''
      confirmPassword.value = ''
      resetError.value = ''
    } else {
      resetError.value = String(i18n.global.t('auth.forgotPassword.errorCodeInvalid'))
    }
  } catch (error: any) {
    resetError.value = error?.response?.data?.message || error?.message || String(i18n.global.t('auth.forgotPassword.errorVerifyFailed'))
  } finally {
    resetLoading.value = false
  }
}

// 提交重置密码（重置密码页面提交）
// 验证逻辑与 UpdatePasswordView.vue 保持一致
async function submitResetPassword() {
  if (!resetToken.value || !newPassword.value || !confirmPassword.value || resetLoading.value) return

  resetError.value = ''

  if (newPassword.value !== confirmPassword.value) {
    resetError.value = String(i18n.global.t('auth.updatePassword.errorMismatch'))
    return
  }

  if (!validatePassword(newPassword.value)) {
    resetError.value = String(i18n.global.t('auth.updatePassword.errorInvalid'))
    return
  }

  resetLoading.value = true

  try {
    // 构建重置密码请求参数
    let resetPasswordParams: any = {}

    // 使用密码加密（如果公钥已加载）
    if (passwordEncryptor.isReady()) {
      try {
        const { encryptedPassword, keyId } = passwordEncryptor.encrypt(newPassword.value)
        resetPasswordParams.encryptedNewPassword = encryptedPassword
        resetPasswordParams.keyId = keyId
        console.log('[ResetPassword] Using encrypted password')
      } catch (encryptError) {
        console.warn('[ResetPassword] Encryption failed, fallback to plaintext:', encryptError)
        resetPasswordParams.newPassword = newPassword.value
      }
    } else {
      // 降级到明文模式
      resetPasswordParams.newPassword = newPassword.value
      console.warn('[ResetPassword] Public key not ready, using plaintext password')
    }

    // 使用 resetToken 调用重置密码接口
    // 在请求参数中直接传递 Authorization header
    const response = await api.auth.resetPasswordCreate(
      resetPasswordParams,
      {
        headers: {
          Authorization: `Bearer ${resetToken.value}`,
        },
      }
    )

    if (response.data?.changed) {
      toast(String(i18n.global.t('auth.forgotPassword.successReset')))
      // 重置密码成功，返回登录页面
      mode.value = 'login'
      email.value = resetEmail.value
      password.value = ''
      // 清空表单
      resetToken.value = ''
      resetEmail.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
      verificationCode.value = ''
      forgotEmail.value = ''
    } else {
      resetError.value = String(i18n.global.t('auth.forgotPassword.errorResetFailed'))
    }
  } catch (error: any) {
    resetError.value = error?.response?.data?.message || error?.message || String(i18n.global.t('auth.forgotPassword.errorResetFailed'))
  } finally {
    resetLoading.value = false
  }
}

// 组件卸载时清除倒计时
onBeforeUnmount(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
})
</script>

<template>
  <div class="w-full max-w-md">
    <!-- 登录表单 -->
    <div v-if="mode === 'login'" class="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden w-full">
      <div class="px-6 pt-7 pb-5 text-center">
        <div class="flex justify-center mb-3">
          <div class="w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10">
            <Lock class="w-7 h-7 text-white" />
          </div>
        </div>
        <h2 class="text-2xl font-bold text-slate-900">{{ $t('auth.login.title') }}</h2>
      </div>

      <form class="px-6 pb-6 space-y-3" @submit.prevent="submit">
        <div class="space-y-1">
          <label for="email" class="block text-sm font-semibold text-slate-700">{{ $t('auth.login.email') }}</label>
          <div class="relative">
            <Mail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="email"
              v-model="email"
              type="email"
              :placeholder="$t('auth.login.emailPlaceholder')"
              class="pl-12"
              :disabled="isLoading"
            />
          </div>
        </div>

        <div class="space-y-1">
          <div class="flex items-center justify-between mb-1">
            <label for="password" class="text-sm font-semibold text-slate-700">{{ $t('auth.login.password') }}</label>
            <button
              type="button"
              class="text-xs text-slate-500 hover:text-slate-700 hover:underline"
              @click="switchToForgot"
            >
              {{ $t('auth.login.forgotPassword') }}
            </button>
          </div>
          <div class="relative">
            <Lock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              :placeholder="$t('auth.login.passwordPlaceholder')"
              class="pl-12 pr-12"
              :disabled="isLoading"
            />
            <button
              type="button"
              class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              :disabled="isLoading"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" class="w-5 h-5" />
              <Eye v-else class="w-5 h-5" />
            </button>
          </div>
        </div>

        <div v-if="error" class="rounded-lg border border-red-200 bg-red-100 text-red-700 text-sm py-2 px-3">
          {{ error }}
        </div>

        <Button
          type="submit"
          class="w-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10 hover:opacity-95 active:opacity-90 mt-5"
          :disabled="isLoading || !isFormValid"
        >
          {{ isLoading ? $t('auth.login.submitting') : $t('auth.login.submit') }}
        </Button>
      </form>
    </div>

    <!-- 忘记密码表单 -->
    <div v-else-if="mode === 'forgot'" class="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden w-full">
      <div class="px-6 pt-7 pb-5 text-center">
        <div class="flex justify-center mb-3">
          <div class="w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10">
            <Lock class="w-7 h-7 text-white" />
          </div>
        </div>
        <h2 class="text-2xl font-bold text-slate-900">{{ $t('auth.forgotPassword.title') }}</h2>
      </div>

      <form class="px-6 pb-6 space-y-3" @submit.prevent="verifyResetCode">
        <div class="space-y-1">
          <label for="forgot-email" class="block text-sm font-semibold text-slate-700">{{ $t('auth.forgotPassword.email') }}</label>
          <div class="relative">
            <Mail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              id="forgot-email"
              v-model="forgotEmail"
              type="email"
              placeholder="your@example.com"
              class="pl-12"
              :disabled="forgotLoading || resetLoading"
            />
          </div>
        </div>

        <div class="space-y-1">
          <label for="forgot-code" class="block text-sm font-semibold text-slate-700">{{ $t('auth.forgotPassword.verificationCode') }}</label>
          <div class="flex gap-2">
            <div class="relative flex-1">
              <Input
                id="forgot-code"
                v-model="verificationCode"
                type="text"
                :placeholder="$t('auth.forgotPassword.verificationCodePlaceholder')"
                :disabled="resetLoading"
              />
            </div>
            <Button
              variant="outline"
              class="whitespace-nowrap"
              :disabled="forgotLoading || !forgotEmail.includes('@') || countdown > 0"
              @click="submitForgot"
            >
              {{ countdown > 0 ? `${countdown}s` : (forgotLoading ? $t('auth.forgotPassword.sending') : $t('auth.forgotPassword.sendCode')) }}
            </Button>
          </div>
        </div>

        <p class="text-xs text-slate-500">{{ $t('auth.forgotPassword.hint') }}</p>

        <div v-if="resetError || forgotError" class="rounded-lg border border-red-200 bg-red-100 text-red-700 text-sm py-2 px-3">
          {{ resetError || forgotError }}
        </div>

        <Button
          type="submit"
          class="w-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10 hover:opacity-95 active:opacity-90 mt-4"
          :disabled="resetLoading || !forgotEmail.includes('@') || !verificationCode.trim()"
        >
          {{ resetLoading ? $t('auth.forgotPassword.verifying') : $t('auth.forgotPassword.verify') }}
        </Button>

        <button
          type="button"
          class="w-full text-sm text-slate-500 hover:text-slate-700 hover:underline transition-colors mt-3"
          @click="backToLogin"
        >
          {{ $t('auth.forgotPassword.backToLogin') }}
        </button>
      </form>
    </div>

    <!-- 重置密码表单 -->
    <div v-else-if="mode === 'reset'" class="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
      <div class="px-6 pt-7 pb-5 text-center">
        <div class="flex justify-center mb-3">
          <div class="w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10">
            <Lock class="w-7 h-7 text-white" />
          </div>
        </div>
        <h2 class="text-2xl font-bold text-slate-900">{{ $t('auth.resetPassword.title') }}</h2>
      </div>

      <form class="px-6 pb-7 space-y-4" @submit.prevent="submitResetPassword">
        <div class="space-y-2">
          <label for="new-password" class="text-sm font-semibold text-slate-700">{{ $t('auth.resetPassword.newPassword') }}</label>
          <div class="relative">
            <Input
              id="new-password"
              v-model="newPassword"
              :type="showNewPassword ? 'text' : 'password'"
              :placeholder="$t('auth.resetPassword.newPasswordPlaceholder')"
              :class="hasInvalidCharsInNewPassword ? 'pr-10 bg-slate-50 border-red-300 focus:border-red-500 focus:ring-red-500' : 'pr-10 bg-slate-50'"
              :disabled="resetLoading"
              @paste="handlePasswordPaste"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              :disabled="resetLoading"
              @click="showNewPassword = !showNewPassword"
            >
              <EyeOff v-if="showNewPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
          <div v-if="hasInvalidCharsInNewPassword" class="flex items-center gap-1.5 text-red-600 text-sm">
            <AlertCircle class="w-4 h-4" />
            <span>{{ $t('auth.updatePassword.errorInvalidCharsSpecial') }}</span>
          </div>
        </div>

        <div class="space-y-2">
          <label for="confirm-password" class="text-sm font-semibold text-slate-700">{{ $t('auth.resetPassword.confirmPassword') }}</label>
          <div class="relative">
            <Input
              id="confirm-password"
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              :placeholder="$t('auth.resetPassword.confirmPasswordPlaceholder')"
              :class="passwordMismatch ? 'pr-10 bg-slate-50 border-red-300 focus:border-red-500 focus:ring-red-500' : 'pr-10 bg-slate-50'"
              :disabled="resetLoading"
              @paste="handlePasswordPaste"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              :disabled="resetLoading"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <EyeOff v-if="showConfirmPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
          <div v-if="passwordMismatch" class="flex items-center gap-1.5 text-red-600 text-sm">
            <AlertCircle class="w-4 h-4" />
            <span>{{ $t('auth.updatePassword.errorMismatch') }}</span>
          </div>
        </div>

        <!-- 密码要求 -->
        <PasswordRequirements :password="newPassword" />

        <div v-if="resetError" class="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm py-2 px-3">
          {{ resetError }}
        </div>

        <Button
          type="submit"
          class="w-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10 hover:opacity-95 active:opacity-90"
          :disabled="resetLoading || !isResetFormValid"
        >
          {{ resetLoading ? $t('auth.resetPassword.submitting') : $t('auth.resetPassword.submit') }}
        </Button>

        <Button
          type="button"
          variant="ghost"
          class="w-full"
          :disabled="resetLoading"
          @click="backToLogin"
        >
          {{ $t('auth.resetPassword.backToLogin') }}
        </Button>
      </form>
    </div>
  </div>
</template>

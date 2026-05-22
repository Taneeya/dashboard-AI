<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AlertCircle, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-vue-next'
import Button from '../../components/ui/Button.vue'
import Input from '../../components/ui/Input.vue'
import PasswordRequirements from '../../components/auth/PasswordRequirements.vue'
import { toast } from '../../composables/useToast'
import { updatePassword } from '../../services/auth/api'
import { hasInvalidChars, passwordRequirements, validatePassword } from '../../services/auth/password'
import { clearAuthSession } from '../../services/auth/storage'
import { i18n } from '../../i18n'
import { handlePasswordPaste } from '../../utils/password'

const router = useRouter()

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const error = ref('')
const success = ref(false)
const isLoading = ref(false)

const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const allMet = computed(() => passwordRequirements(newPassword.value).every((r) => r.met))

// 检查密码是否匹配（仅当两个密码都不为空时才显示提示）
const passwordMismatch = computed(() => {
  return confirmPassword.value && newPassword.value && confirmPassword.value !== newPassword.value
})

// 检查新密码是否包含非法字符
const hasInvalidCharsInNewPassword = computed(() => {
  return hasInvalidChars(newPassword.value)
})
async function submit() {
  error.value = ''

  if (!currentPassword.value) {
    error.value = String(i18n.global.t('auth.updatePassword.errorNeedCurrent'))
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    error.value = String(i18n.global.t('auth.updatePassword.errorMismatch'))
    return
  }
  if (!validatePassword(newPassword.value)) {
    error.value = String(i18n.global.t('auth.updatePassword.errorInvalid'))
    return
  }
  if (currentPassword.value === newPassword.value) {
    error.value = String(i18n.global.t('auth.updatePassword.errorSame'))
    return
  }

  isLoading.value = true
  try {
    const result = await updatePassword(currentPassword.value, newPassword.value, confirmPassword.value)
    if (!result.ok) {
      error.value = result.message
      return
    }
    // 修改密码成功，清除session，让用户重新登录
    clearAuthSession()
    success.value = true
    toast(String(i18n.global.t('auth.updatePassword.toastSuccess')))
  } catch {
    error.value = String(i18n.global.t('auth.updatePassword.errorFailed'))
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-md">
    <div class="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
      <div v-if="!success"
           class="px-6 pt-7 pb-5 text-center">
        <div class="flex justify-center mb-3">
          <div
               class="w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10">
            <ShieldCheck class="w-7 h-7 text-white" />
          </div>
        </div>
        <h2 class="text-2xl font-bold text-slate-900">{{ $t('auth.updatePassword.title') }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ $t('auth.updatePassword.subtitle') }}</p>
      </div>

      <div v-if="success"
           class="px-6 py-8">
        <div class="flex flex-col items-center text-center space-y-3 py-2">
          <div class="w-14 h-14 rounded-full flex items-center justify-center bg-green-100">
            <CheckCircle2 class="w-7 h-7 text-green-600" />
          </div>
          <div>
            <div class="font-semibold text-slate-900"
                 style="font-size: 20px;">{{ $t('auth.updatePassword.successTitle') }}</div>
            <div class="text-slate-500 mt-1"
                 style="font-size: 14px;">{{ $t('auth.updatePassword.successHint') }}</div>
          </div>
        </div>
        <div class="mt-5">
          <Button class="w-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10 hover:opacity-95 active:opacity-90"
                  @click="router.push('/login')">{{ $t('auth.updatePassword.back') }}</Button>
        </div>
      </div>

      <form v-else
            class="px-6 pb-7 space-y-4"
            @submit.prevent="submit">
        <div class="space-y-2">
          <label for="currentPassword"
                 class="text-sm font-semibold text-slate-700">{{ $t('auth.updatePassword.currentPassword') }}</label>
          <div class="relative">
            <Input id="currentPassword"
                   v-model="currentPassword"
                   :type="showCurrentPassword ? 'text' : 'password'"
                   :placeholder="$t('auth.updatePassword.errorNeedCurrent')"
                   class="pr-10 bg-slate-50"
                   :disabled="isLoading"
                   @paste="handlePasswordPaste" />
            <button type="button"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    :disabled="isLoading"
                    @click="showCurrentPassword = !showCurrentPassword">
              <EyeOff v-if="showCurrentPassword"
                      class="w-4 h-4" />
              <Eye v-else
                   class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <label for="newPassword"
                 class="text-sm font-semibold text-slate-700">{{ $t('auth.updatePassword.newPassword') }}</label>
          <div class="relative">
            <Input id="newPassword"
                   v-model="newPassword"
                   :type="showNewPassword ? 'text' : 'password'"
                   :placeholder="$t('auth.updatePassword.newPassword')"
                   class="pr-10 bg-slate-50"
                   :disabled="isLoading"
                   @paste="handlePasswordPaste" />
            <button type="button"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    :disabled="isLoading"
                    @click="showNewPassword = !showNewPassword">
              <EyeOff v-if="showNewPassword"
                      class="w-4 h-4" />
              <Eye v-else
                   class="w-4 h-4" />
            </button>
          </div>
          <div v-if="hasInvalidCharsInNewPassword"
               class="flex items-center gap-1.5 text-red-600 text-sm">
            <AlertCircle class="w-4 h-4" />
            <span>{{ $t('auth.updatePassword.errorInvalidCharsSpecial') }}</span>
          </div>
        </div>

        <div class="space-y-2">
          <label for="confirmPassword"
                 class="text-sm font-semibold text-slate-700">{{ $t('auth.updatePassword.confirmNewPassword') }}</label>
          <div class="relative">
            <Input id="confirmPassword"
                   v-model="confirmPassword"
                   :type="showConfirmPassword ? 'text' : 'password'"
                   :placeholder="$t('auth.updatePassword.confirmNewPassword')"
                   :class="passwordMismatch ? 'pr-10 bg-slate-50 border-red-300 focus:border-red-500 focus:ring-red-500' : 'pr-10 bg-slate-50'"
                   :disabled="isLoading"
                   @paste="handlePasswordPaste" />
            <button type="button"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    :disabled="isLoading"
                    @click="showConfirmPassword = !showConfirmPassword">
              <EyeOff v-if="showConfirmPassword"
                      class="w-4 h-4" />
              <Eye v-else
                   class="w-4 h-4" />
            </button>
          </div>
          <div v-if="passwordMismatch"
               class="flex items-center gap-1.5 text-red-600 text-sm">
            <AlertCircle class="w-4 h-4" />
            <span>兩次輸入的密碼不一致</span>
          </div>
        </div>

        <!-- 密码要求 -->
        <PasswordRequirements :password="newPassword" />

        <div v-if="error"
             class="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm py-2 px-3">
          {{ error }}
        </div>

        <Button type="submit"
                class="w-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10 hover:opacity-95 active:opacity-90"
                :disabled="isLoading || !allMet || confirmPassword !== newPassword || !currentPassword">
          {{ isLoading ? $t('auth.updatePassword.submitting') : $t('auth.updatePassword.submit') }}
        </Button>

        <Button type="button"
                variant="ghost"
                class="w-full"
                :disabled="isLoading"
                @click="router.push('/')">
          {{ $t('auth.updatePassword.cancel') }}
        </Button>
      </form>
    </div>
  </div>
</template>

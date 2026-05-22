<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-vue-next'
import Button from '../../components/ui/Button.vue'
import Input from '../../components/ui/Input.vue'
import { toast } from '../../composables/useToast'
import { changeFirstLoginPassword } from '../../services/auth/api'
import { hasInvalidChars, passwordRequirements, validatePassword } from '../../services/auth/password'
import { i18n } from '../../i18n'

const router = useRouter()
const route = useRoute()

const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const error = ref('')
const success = ref(false)
const isLoading = ref(false)
const showOldPassword = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const requirements = computed(() => passwordRequirements(newPassword.value))
const allMet = computed(() => requirements.value.every((r) => r.met))

// 检查新密码是否包含非法字符
const hasInvalidCharsInNewPassword = computed(() => {
  return hasInvalidChars(newPassword.value)
})

async function submit() {
  error.value = ''

  if (newPassword.value !== confirmPassword.value) {
    error.value = String(i18n.global.t('auth.changePassword.errorMismatch'))
    return
  }

  if (!validatePassword(newPassword.value)) {
    error.value = String(i18n.global.t('auth.changePassword.errorInvalid'))
    return
  }

  isLoading.value = true
  try {
    const result = await changeFirstLoginPassword(oldPassword.value, newPassword.value, confirmPassword.value)
    if (!result.ok) {
      error.value = result.message
      return
    }
    success.value = true
    toast(String(i18n.global.t('auth.changePassword.toastSuccess')))

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''

    // 根据 nextStep 跳转到对应页面
    window.setTimeout(() => {
      switch (result.next) {
        case 'setup-2fa':
          router.push({ path: '/bind-2fa', query: redirect ? { redirect } : undefined })
          break
        case 'verify-2fa':
          router.push({ path: '/verify-2fa', query: redirect ? { redirect } : undefined })
          break
        case 'completed':
        default:
          router.push(redirect || '/')
          break
      }
    }, 1200)
  } catch {
    error.value = String(i18n.global.t('auth.changePassword.errorFailed'))
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-md">
    <div class="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
      <div class="px-6 pt-7 pb-5 text-center">
        <div class="flex justify-center mb-3">
          <div
            class="w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10"
          >
            <ShieldCheck class="w-7 h-7 text-white" />
          </div>
        </div>
        <h2 class="text-2xl font-bold text-slate-900">{{ $t('auth.changePassword.title') }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ $t('auth.changePassword.subtitle') }}</p>
      </div>

      <div v-if="success" class="px-6 pb-7">
        <div class="flex flex-col items-center text-center space-y-3 py-2">
          <div class="w-14 h-14 rounded-full flex items-center justify-center bg-green-100">
            <CheckCircle2 class="w-7 h-7 text-green-600" />
          </div>
          <div>
            <div class="text-base font-semibold text-slate-900">{{ $t('auth.changePassword.successTitle') }}</div>
            <div class="text-sm text-slate-500 mt-1">{{ $t('auth.changePassword.successHint') }}</div>
          </div>
        </div>
      </div>

      <form v-else class="px-6 pb-7 space-y-4" @submit.prevent="submit">
        <div class="space-y-2">
          <label for="oldPassword" class="text-sm font-semibold text-slate-700">當前密碼</label>
          <div class="relative">
            <Input
              id="oldPassword"
              v-model="oldPassword"
              :type="showOldPassword ? 'text' : 'password'"
              placeholder="請輸入當前密碼"
              class="pr-10 bg-slate-50"
              :disabled="isLoading"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              :disabled="isLoading"
              @click="showOldPassword = !showOldPassword"
            >
              <EyeOff v-if="showOldPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <label for="newPassword" class="text-sm font-semibold text-slate-700">{{ $t('auth.changePassword.password') }}</label>
          <div class="relative">
            <Input
              id="newPassword"
              v-model="newPassword"
              :type="showPassword ? 'text' : 'password'"
              :placeholder="$t('auth.changePassword.password')"
              class="pr-10 bg-slate-50"
              :disabled="isLoading"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              :disabled="isLoading"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
           <div v-if="hasInvalidCharsInNewPassword" class="flex items-center gap-1.5 text-red-600 text-sm">
            <AlertCircle class="w-4 h-4" />
            <span>{{ $t('auth.updatePassword.errorInvalidCharsSpecial') }}</span>
          </div>
        </div>

        <div class="space-y-2">
          <label for="confirmPassword" class="text-sm font-semibold text-slate-700">{{ $t('auth.changePassword.confirmPassword') }}</label>
          <div class="relative">
            <Input
              id="confirmPassword"
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              :placeholder="$t('auth.changePassword.confirmPassword')"
              class="pr-10 bg-slate-50"
              :disabled="isLoading"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              :disabled="isLoading"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <EyeOff v-if="showConfirmPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="bg-slate-50 p-3 rounded-md space-y-2">
          <div class="text-sm font-semibold text-slate-700">{{ $t('auth.changePassword.requirementsTitle') }}</div>
          <div class="space-y-1.5">
            <div v-for="req in requirements" :key="req.text" class="flex items-center gap-2 text-sm">
              <CheckCircle2 v-if="req.met" class="w-4 h-4 text-green-500" />
              <AlertCircle v-else class="w-4 h-4 text-slate-400" />
              <span :class="req.met ? 'text-green-600' : 'text-slate-600'">{{ req.text }}</span>
            </div>
          </div>
        </div>

        <div v-if="error" class="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm py-2 px-3">
          {{ error }}
        </div>

        <Button
          type="submit"
          class="w-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10 hover:opacity-95 active:opacity-90"
          :disabled="isLoading || !allMet || confirmPassword !== newPassword || !oldPassword"
        >
          {{ isLoading ? $t('auth.changePassword.submitting') : $t('auth.changePassword.submit') }}
        </Button>
      </form>
    </div>
  </div>
</template>

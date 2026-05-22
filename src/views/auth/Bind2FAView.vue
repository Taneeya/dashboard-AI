<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CheckCircle2, QrCode, Smartphone } from 'lucide-vue-next'
import Button from '../../components/ui/Button.vue'
import Input from '../../components/ui/Input.vue'
import { toast } from '../../composables/useToast'
import { useClipboard } from '../../composables/useClipboard'
import { setup2FA, confirm2FA } from '../../services/auth/api'
import { i18n } from '../../i18n'


const router = useRouter()
const route = useRoute()
const { copied, copy } = useClipboard(1800)

const error = ref('')
const success = ref(false)
const isLoading = ref(false)
const isLoadingSetup = ref(false)
const verificationCode = ref('')

const secret = ref<string>('')
const manualEntryKey = ref<string>('')
const qrDataUrl = ref<string>('')

async function loadSetup2FA() {
  isLoadingSetup.value = true
  error.value = ''

  try {
    const result = await setup2FA()
    if (!result.ok) {
      error.value = result.message
      return
    }

    qrDataUrl.value = result.qrCode
    secret.value = result.secret
    manualEntryKey.value = result.manualEntryKey
  } catch {
    error.value = '獲取2FA設置信息失敗，請刷新頁面重試'
  } finally {
    isLoadingSetup.value = false
  }
}

async function submit() {
  error.value = ''

  if (!/^\d{6}$/.test(verificationCode.value)) {
    error.value = String(i18n.global.t('auth.bind2fa.errorNeedCode'))
    return
  }

  isLoading.value = true
  try {
    const result = await confirm2FA(verificationCode.value)
    
    if (!result.ok) {
      error.value = result.message
      return
    }

    success.value = true
    toast(String(i18n.global.t('auth.bind2fa.toastSuccess')))

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''

    // 根据 nextStep 跳转
    window.setTimeout(() => {
      switch (result.next) {
        case 'verify-2fa':
          router.push({ path: '/verify-2fa', query: redirect ? { redirect } : undefined })
          break
        case 'completed':
        default:
          router.push(redirect || "/")
          break
      }
    }, 1200)
  } finally {
    isLoading.value = false
  }
}

async function copySecret() {
  const ok = await copy(manualEntryKey.value || secret.value)
  if (ok) toast(String(i18n.global.t('auth.bind2fa.toastCopied')))
}

onMounted(() => {
  loadSetup2FA()
})
</script>

<template>
  <div class="w-full max-w-md">
    <div class="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
      <div class="px-6 pt-7 pb-5 text-center">
        <div class="flex justify-center mb-3">
          <div
               class="w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10">
            <Smartphone class="w-7 h-7 text-white" />
          </div>
        </div>
        <h2 class="text-2xl font-bold text-slate-900">{{ $t('auth.bind2fa.title') }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ $t('auth.bind2fa.subtitle') }}</p>
      </div>

      <div v-if="success"
           class="px-6 pb-7">
        <div class="flex flex-col items-center text-center space-y-3 py-2">
          <div class="w-14 h-14 rounded-full flex items-center justify-center bg-green-100">
            <CheckCircle2 class="w-7 h-7 text-green-600" />
          </div>
          <div>
            <div class="text-base font-semibold text-slate-900">{{ $t('auth.bind2fa.successTitle') }}</div>
            <div class="text-sm text-slate-500 mt-1">{{ $t('auth.bind2fa.successHint') }}</div>
          </div>
        </div>
      </div>

      <form v-else
            class="px-6 pb-7 space-y-4"
            @submit.prevent="submit">
        <div class="space-y-3">
          <div class="flex items-start gap-3">
            <div
                 class="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center flex-shrink-0 font-semibold bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)]">
              1
            </div>
            <div>
              <div class="font-semibold text-sm text-slate-900">{{ $t('auth.bind2fa.step1Title') }}</div>
              <div class="text-xs text-slate-500 mt-1">{{ $t('auth.bind2fa.step1Desc') }}</div>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <div
                 class="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center flex-shrink-0 font-semibold bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)]">
              2
            </div>
            <div>
              <div class="font-semibold text-sm text-slate-900">{{ $t('auth.bind2fa.step2Title') }}</div>
              <div class="text-xs text-slate-500 mt-1">{{ $t('auth.bind2fa.step2Desc') }}</div>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <div
                 class="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center flex-shrink-0 font-semibold bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)]">
              3
            </div>
            <div>
              <div class="font-semibold text-sm text-slate-900">{{ $t('auth.bind2fa.step3Title') }}</div>
              <div class="text-xs text-slate-500 mt-1">{{ $t('auth.bind2fa.step3Desc') }}</div>
            </div>
          </div>
        </div>

        <div class="flex flex-col items-center space-y-3 p-4 bg-white rounded-lg border border-slate-200">
          <div v-if="isLoadingSetup"
               class="w-48 h-48 bg-slate-100 flex flex-col items-center justify-center space-y-2">
            <QrCode class="w-20 h-20 text-slate-400 animate-pulse" />
            <div class="text-xs text-slate-500 text-center px-4">{{ $t('auth.bind2fa.generatingQr') }}</div>
          </div>
          <div v-else-if="qrDataUrl"
               class="w-48 h-48 border border-slate-200 rounded-lg overflow-hidden bg-white">
            <img :src="qrDataUrl"
                 :alt="$t('auth.bind2fa.qrAlt')"
                 class="w-full h-full" />
          </div>
          <div v-else
               class="w-48 h-48 bg-slate-100 flex flex-col items-center justify-center space-y-2">
            <QrCode class="w-20 h-20 text-slate-400" />
            <div class="text-xs text-red-500 text-center px-4">加載失敗，請刷新頁面重試</div>
          </div>

          <div class="w-full text-xs text-slate-600 text-center space-y-2">
            <div>{{ $t('auth.bind2fa.manualSecret') }}</div>
            <div class="flex items-center justify-center gap-2">
              <code
                    class="px-2 py-1 bg-slate-100 rounded font-mono select-all text-xs break-all">{{ manualEntryKey || secret }}</code>
              <button type="button"
                      class="px-2 py-1 text-xs font-semibold text-[var(--primary)] hover:text-[var(--primary-hover)] hover:bg-slate-100 rounded flex-shrink-0 transition-colors"
                      @click="copySecret">
                {{ copied ? $t('auth.bind2fa.copied') : $t('auth.bind2fa.copy') }}
              </button>
            </div>
          </div>
        </div>

        <div class="space-y-2">
          <label for="verificationCode"
                 class="text-sm font-semibold text-slate-700">{{ $t('auth.bind2fa.codeLabel') }}</label>
          <Input id="verificationCode"
                 :model-value="verificationCode"
                 type="text"
                 :placeholder="$t('auth.bind2fa.codePlaceholder')"
                 class="text-center text-2xl tracking-widest bg-slate-50 placeholder:text-base"
                 :disabled="isLoading"
                 @update:model-value="(v) => (verificationCode = String(v).replace(/\D/g, '').slice(0, 6))" />
        </div>

        <div v-if="error"
             class="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm py-2 px-3">
          {{ error }}
        </div>

        <Button type="submit"
                class="w-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10 hover:opacity-95 active:opacity-90"
                :disabled="isLoading || verificationCode.length !== 6">
          {{ isLoading ? $t('auth.bind2fa.verifying') : $t('auth.bind2fa.submit') }}
        </Button>
      </form>
    </div>
  </div>
</template>

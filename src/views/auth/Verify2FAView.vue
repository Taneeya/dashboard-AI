<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle, Shield } from 'lucide-vue-next'
import Button from '../../components/ui/Button.vue'
import Input from '../../components/ui/Input.vue'
import { toast } from '../../composables/useToast'
import { verify2FA } from '../../services/auth/api'
import { i18n } from '../../i18n'

const router = useRouter()
const route = useRoute()

const verificationCode = ref('')
const error = ref('')
const isLoading = ref(false)

async function submit() {
  error.value = ''

  if (!/^\d{6}$/.test(verificationCode.value)) {
    error.value = String(i18n.global.t('auth.verify2fa.errorNeedCode'))
    return
  }

  isLoading.value = true
  try {
    const result = await verify2FA(verificationCode.value)

    if (!result.ok) {
      error.value = result.message
      return
    }

    toast(String(i18n.global.t('auth.verify2fa.toastSuccess')))

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    await router.replace(redirect || "/")
  } finally {
    isLoading.value = false
  }
}

function onUpdateModelValue(v: string | number) {
  verificationCode.value = String(v).replace(/\D/g, '').slice(0, 6)
}
</script>

<template>
  <div class="w-full max-w-md">
    <div class="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
      <div class="px-6 pt-7 pb-5 text-center">
        <div class="flex justify-center mb-3">
          <div
               class="w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10">
            <Shield class="w-7 h-7 text-white" />
          </div>
        </div>
        <h2 class="text-2xl font-bold text-slate-900">{{ $t('auth.verify2fa.title') }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ $t('auth.verify2fa.subtitle') }}</p>
      </div>

      <form class="px-6 pb-7 space-y-4"
            @submit.prevent="submit">
        <div v-if="error"
             class="rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm py-2 px-3 flex items-start gap-2">
          <AlertCircle class="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{{ error }}</span>
        </div>

        <div class="space-y-2">
          <label for="verificationCode"
                 class="text-sm font-semibold text-slate-700 text-center block">{{ $t('auth.verify2fa.codeLabel')
                }}</label>
          <div class="flex justify-center">
            <Input id="verificationCode"
                   :model-value="verificationCode"
                   type="text"
                   placeholder="000000"
                   class="w-48 text-center text-3xl tracking-widest font-mono bg-slate-50"
                   :disabled="isLoading"
                   @update:model-value="onUpdateModelValue" />
          </div>
          <div class="text-xs text-center text-slate-500">{{ $t('auth.verify2fa.hint') }}</div>
        </div>

        <Button type="submit"
                class="w-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] shadow-lg shadow-slate-900/10 hover:opacity-95 active:opacity-90"
                :disabled="isLoading || verificationCode.length !== 6">
          {{ isLoading ? $t('auth.verify2fa.verifying') : $t('auth.verify2fa.submit') }}
        </Button>
      </form>
    </div>
  </div>
</template>

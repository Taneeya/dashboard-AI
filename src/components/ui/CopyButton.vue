<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { CircleCheckBig, Copy } from 'lucide-vue-next'
import { copyToClipboard } from '../../utils'
import { toast } from '../../composables/useToast'

interface Props {
  text: string
  showToast?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  showToast: true,
  size: 'md',
})

const { t } = useI18n()

const copied = ref(false)
let timer: number | null = null

const sizeClasses = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
}

async function handleCopy() {
  if (copied.value) return

  const success = await copyToClipboard(props.text)

  if (success) {
    copied.value = true

    if (props.showToast) {
      toast({ message: t('common.copySuccess'), type: 'success' })
    }

    // 清除之前的定时器
    if (timer) {
      window.clearTimeout(timer)
    }

    // 1秒后重置状态
    timer = window.setTimeout(() => {
      copied.value = false
      timer = null
    }, 1000)
  } else {
    if (props.showToast) {
      toast({ message: t('common.copyFailed'), type: 'error' })
    }
  }
}
</script>

<template>
  <button
    type="button"
    class="detail-icon-btn copy-icon-btn"
    :class="{ 'text-green-500': copied }"
    :aria-label="$t('common.copy')"
    :title="copied ? $t('common.copied') : $t('common.copy')"
    @click="handleCopy"
  >
    <CircleCheckBig class="text-green-500" v-if="copied" :class="sizeClasses[size]" />
    <Copy  v-else :class="sizeClasses[size]" />
  </button>
</template>

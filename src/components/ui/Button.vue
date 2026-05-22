<script setup lang="ts">
import { computed } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import { cn } from '../../lib/utils'

type Variant = 'default' | 'outline' | 'ghost' | 'destructive' | 'text'
type Size = 'default' | 'sm' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: Variant
    size?: Size
    disabled?: boolean
    loading?: boolean
    type?: 'button' | 'submit' | 'reset'
    class?: string
  }>(),
  {
    variant: 'default',
    size: 'default',
    disabled: false,
    loading: false,
    type: 'button',
    class: '',
  },
)

const isDisabled = computed(() => props.disabled || props.loading)

const base =
  'inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors active:scale-95 disabled:opacity-50 disabled:pointer-events-none shrink-0 whitespace-nowrap'

const variantClass = computed(() => {
  switch (props.variant) {
    case 'outline':
      return 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
    case 'ghost':
      return 'bg-transparent text-slate-700 hover:bg-slate-100'
    case 'destructive':
      return 'bg-red-500 text-white hover:bg-red-600'
    case 'text':
      return 'bg-transparent text-slate-900 font-medium hover:text-[var(--primary)] hover:bg-slate-100'
    default:
      return 'bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]'
  }
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'h-8 px-3 text-[13px]'
    case 'lg':
      return 'h-10 px-6'
    default:
      return 'h-9 px-4'
  }
})
</script>

<template>
  <button :type="type" :disabled="isDisabled" :class="cn(base, variantClass, sizeClass, props.class)">
    <Loader2 v-if="loading" class="size-4 animate-spin" />
    <slot />
  </button>
</template>

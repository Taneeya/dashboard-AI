<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '../../lib/utils'

export type TagVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'submitted'
  | 'failed'
  | 'completed'

export type TagSize = 'xs' | 'sm' | 'md' | 'lg'
export type TagShape = 'rounded' | 'pill'

const props = withDefaults(
  defineProps<{
    variant?: TagVariant
    size?: TagSize
    shape?: TagShape
    class?: string
  }>(),
  {
    variant: 'default',
    size: 'xs',
    shape: 'pill',
    class: '',
  },
)

const base =
  'inline-flex items-center justify-center font-semibold shrink-0 whitespace-nowrap'

const variantClass = computed(() => {
  switch (props.variant) {
    case 'primary':
      return 'bg-blue-100 text-blue-700'
    case 'success':
      return 'bg-green-100 text-green-700'
    case 'warning':
      return 'bg-amber-100 text-amber-700'
    case 'danger':
      return 'bg-red-100 text-red-700'
    case 'info':
      return 'bg-sky-100 text-sky-700'
    // 审核状态专用颜色
    case 'pending':
      return 'bg-blue-100 text-blue-700'
    case 'approved':
      return 'bg-emerald-100 text-emerald-700'
    case 'rejected':
      return 'bg-red-100 text-red-700'
    case 'submitted':
      return 'bg-amber-100 text-amber-700'
    case 'failed':
      return 'bg-rose-100 text-rose-700'
    case 'completed':
      return 'bg-green-100 text-green-700'
    default:
      return 'bg-slate-100 text-slate-700'
  }
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'px-2 py-1 text-xs'
    case 'sm':
      return 'px-2.5 py-1.5 text-xs'
    case 'md':
      return 'px-3 py-1.5 text-sm'
    case 'lg':
      return 'px-4 py-2 text-sm'
    default:
      return 'px-2 py-1 text-xs'
  }
})

const shapeClass = computed(() => {
  switch (props.shape) {
    case 'rounded':
      return 'rounded-md'
    case 'pill':
      return 'rounded-full'
    default:
      return 'rounded-full'
  }
})
</script>

<template>
  <span :class="cn(base, variantClass, sizeClass, shapeClass, props.class)">
    <slot />
  </span>
</template>

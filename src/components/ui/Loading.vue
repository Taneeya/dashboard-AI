<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'

interface Props {
  /** 加载文本 */
  text?: string
  /** 尺寸 */
  size?: 'sm' | 'md' | 'lg'
  /** 是否全屏覆盖 */
  overlay?: boolean
  /** 背景模糊 */
  blur?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  text: '加载中...',
  size: 'md',
  overlay: false,
  blur: true,
})

// 图标尺寸映射
const iconSizeMap = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
}

// 文本尺寸映射
const textSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
}
</script>

<template>
  <div
    :class="[
      'flex flex-col items-center justify-center gap-3',
      overlay ? 'absolute inset-0 bg-white/80 z-10' : '',
      blur && overlay ? 'backdrop-blur-sm' : '',
    ]"
  >
    <Loader2
      :class="[
        iconSizeMap[size],
        'text-blue-500 animate-spin',
      ]"
    />
    <p
      v-if="text"
      :class="[
        textSizeMap[size],
        'text-slate-500',
      ]"
    >
      {{ text }}
    </p>
  </div>
</template>

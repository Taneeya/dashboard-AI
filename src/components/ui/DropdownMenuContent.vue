<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cn } from '../../lib/utils'
import { DropdownMenuKey } from './dropdown-context'

const props = withDefaults(
  defineProps<{
    align?: 'start' | 'end' | 'center'
    side?: 'top' | 'right' | 'bottom' | 'left'
    sideOffset?: number
    alignOffset?: number
    collisionPadding?: number
    class?: string
  }>(),
  {
    align: 'start',
    side: 'bottom',
    sideOffset: 0,
    alignOffset: 0,
    collisionPadding: 8,
    class: '',
  },
)

const menu = inject(DropdownMenuKey, null)
const root = ref<HTMLElement | null>(null)
const actualSide = ref(props.side)
const actualAlign = ref(props.align)

function onDocClick(e: MouseEvent) {
  if (!menu) return
  const el = root.value
  if (!el) return
  const target = e.target as Node | null
  if (target && el.contains(target)) return
  menu.setOpen(false)
}

onMounted(() => {
  document.addEventListener('mousedown', onDocClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocClick)
})

// 碰撞检测和自动调整位置
function adjustPosition() {
  if (!root.value || !menu?.open.value) return

  const rect = root.value.getBoundingClientRect()
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const padding = props.collisionPadding

  // 重置为初始值
  actualSide.value = props.side
  actualAlign.value = props.align

  // 检测垂直方向碰撞
  if (props.side === 'bottom' && rect.bottom > viewportHeight - padding) {
    // 下方空间不足，尝试显示在上方
    actualSide.value = 'top'
  } else if (props.side === 'top' && rect.top < padding) {
    // 上方空间不足，显示在下方
    actualSide.value = 'bottom'
  }

  // 检测水平方向碰撞
  if (props.side === 'right' && rect.right > viewportWidth - padding) {
    actualSide.value = 'left'
  } else if (props.side === 'left' && rect.left < padding) {
    actualSide.value = 'right'
  }

  // 检测对齐方向碰撞
  if (props.align === 'end' && rect.right > viewportWidth - padding) {
    actualAlign.value = 'start'
  } else if (props.align === 'start' && rect.left < padding) {
    actualAlign.value = 'end'
  }
}

// 监听打开状态，触发位置调整
watch(
  () => menu?.open.value,
  (isOpen) => {
    if (isOpen) {
      // 使用 nextTick 确保 DOM 已更新
      setTimeout(adjustPosition, 0)
    }
  },
)

// 计算定位样式类
const positionClasses = computed(() => {
  const classes: string[] = []

  // 主轴定位（side）
  if (actualSide.value === 'bottom') {
    classes.push('top-full')
    classes.push(`mt-[${props.sideOffset}px]`)
  } else if (actualSide.value === 'top') {
    classes.push('bottom-full')
    classes.push(`mb-[${props.sideOffset}px]`)
  } else if (actualSide.value === 'right') {
    classes.push('left-full')
    classes.push(`ml-[${props.sideOffset}px]`)
  } else if (actualSide.value === 'left') {
    classes.push('right-full')
    classes.push(`mr-[${props.sideOffset}px]`)
  }

  // 交叉轴对齐（align）
  if (actualSide.value === 'bottom' || actualSide.value === 'top') {
    if (actualAlign.value === 'end') {
      classes.push('right-0')
      if (props.alignOffset !== 0) {
        classes.push(`mr-[${props.alignOffset}px]`)
      }
    } else if (actualAlign.value === 'center') {
      classes.push('left-1/2 -translate-x-1/2')
    } else {
      classes.push('left-0')
      if (props.alignOffset !== 0) {
        classes.push(`ml-[${props.alignOffset}px]`)
      }
    }
  } else {
    if (actualAlign.value === 'end') {
      classes.push('bottom-0')
      if (props.alignOffset !== 0) {
        classes.push(`mb-[${props.alignOffset}px]`)
      }
    } else if (actualAlign.value === 'center') {
      classes.push('top-1/2 -translate-y-1/2')
    } else {
      classes.push('top-0')
      if (props.alignOffset !== 0) {
        classes.push(`mt-[${props.alignOffset}px]`)
      }
    }
  }

  return classes.join(' ')
})

// 计算内联样式（用于动态 offset）
const positionStyle = computed(() => {
  const style: Record<string, string> = {}

  // 主轴偏移
  if (actualSide.value === 'bottom' && props.sideOffset !== 0) {
    style.marginTop = `${props.sideOffset}px`
  } else if (actualSide.value === 'top' && props.sideOffset !== 0) {
    style.marginBottom = `${props.sideOffset}px`
  } else if (actualSide.value === 'right' && props.sideOffset !== 0) {
    style.marginLeft = `${props.sideOffset}px`
  } else if (actualSide.value === 'left' && props.sideOffset !== 0) {
    style.marginRight = `${props.sideOffset}px`
  }

  // 交叉轴偏移
  if (props.alignOffset !== 0) {
    if (actualSide.value === 'bottom' || actualSide.value === 'top') {
      if (actualAlign.value === 'end') {
        style.marginRight = `${props.alignOffset}px`
      } else if (actualAlign.value === 'start') {
        style.marginLeft = `${props.alignOffset}px`
      }
    } else {
      if (actualAlign.value === 'end') {
        style.marginBottom = `${props.alignOffset}px`
      } else if (actualAlign.value === 'start') {
        style.marginTop = `${props.alignOffset}px`
      }
    }
  }

  return style
})
</script>

<template>
  <div
    v-if="menu?.open.value"
    ref="root"
    :class="
      cn(
        'absolute z-50 min-w-[12rem] max-h-[calc(100vh-6rem)] overflow-y-auto overflow-x-hidden rounded-xl border border-slate-200 bg-white shadow-lg p-1',
        positionClasses,
        props.class,
      )
    "
    :style="positionStyle"
  >
    <slot />
  </div>
</template>

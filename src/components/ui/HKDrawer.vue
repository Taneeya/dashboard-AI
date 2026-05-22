<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { cn } from '../../lib/utils'
import { X } from 'lucide-vue-next'
import Loading from './Loading.vue'

const props = withDefaults(
  defineProps<{
    class?: string
    title?: string
    loading?: boolean
  }>(),
  {
    class: '',
    title: "详情"
  },
)
const modelValue = defineModel("modelValue")


function close() {
  modelValue.value = false
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

watch(
  () => modelValue.value,
  (isOpen) => {
    if (isOpen) {
      document.addEventListener('keydown', onKeydown)
      document.body.style.overflow = 'hidden'
    } else {
      document.removeEventListener('keydown', onKeydown)
      document.body.style.overflow = ''
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-overlay">
      <div v-if="modelValue"
           class="fixed inset-0 z-50">
        <div class="absolute inset-0 bg-black/20"
             @click="close" />
      </div>
    </Transition>

    <Transition name="drawer-slide">
      <div v-if="modelValue"
           class="fixed inset-y-0 right-0 z-50 w-full max-w-md">
        <div :class="cn(
          'h-full bg-white border-l border-slate-200 shadow-xl',
          props.class,
        )">
          <div class="h-full flex flex-col">
            <div class="px-5 pt-3 pb-[14px] border-b border-slate-200 flex items-center justify-between flex-shrink-0">
              <h2 class="text-base font-semibold text-slate-900">{{ props.title }}</h2>
              <button class="text-slate-500 hover:text-slate-700"
                      type="button"
                      @click="close">
                <X />
              </button>
            </div>
            <div class="hk-drawer-body overflow-y-auto flex-1 min-h-0 relative">
              <!-- Loading 状态 -->
              <Loading
                v-if="props.loading"
                text="加载中..."
                overlay
              />

              <!-- 内容区域 -->
              <slot />
            </div>
            <div class="drawer-footer flex-shrink-0">
              <slot name="footer" />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 背景遮罩淡入淡出动画 */
.drawer-overlay-enter-active,
.drawer-overlay-leave-active {
  transition: opacity 0.3s ease;
}

.drawer-overlay-enter-from,
.drawer-overlay-leave-to {
  opacity: 0;
}

.drawer-overlay-enter-to,
.drawer-overlay-leave-from {
  opacity: 1;
}

/* Drawer 从右向左滑入动画 */
.drawer-slide-enter-active {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.drawer-slide-leave-active {
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.6, 1);
}

.drawer-slide-enter-from {
  transform: translateX(100%);
}

.drawer-slide-enter-to,
.drawer-slide-leave-from {
  transform: translateX(0);
}

.drawer-slide-leave-to {
  transform: translateX(100%);
}
</style>

<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { cn } from '../../lib/utils'

const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    class?: string
  }>(),
  {
    title: '',
    class: '',
  },
)

const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

function close() {
  emit('update:open', false)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

watch(
  () => props.open,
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
    <div v-if="open" class="fixed inset-0 z-50">
      <div class="absolute inset-0 bg-black/30" @click="close" />
      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div
          :class="
            cn(
              'w-full max-w-[560px] max-h-[90vh] flex flex-col rounded-xl border border-slate-200 bg-white shadow-xl',
              'animate-in duration-200',
              props.class,
            )
          "
        >
          <div v-if="title" class="px-6 pt-5 pb-3 border-b border-slate-200 flex-shrink-0">
            <h3 class="text-lg font-semibold text-slate-900">{{ title }}</h3>
          </div>
          <div class="px-6 py-5 overflow-y-auto flex-1 min-h-0">
            <slot />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { cn } from '../../lib/utils'

const props = withDefaults(
  defineProps<{
    open: boolean
    class?: string
  }>(),
  {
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
      <div class="absolute inset-0 bg-black/20" @click="close" />
      <div class="absolute inset-y-0 right-0 w-full max-w-md">
        <div
          :class="
            cn(
              'h-full bg-white border-l border-slate-200 shadow-xl',
              'animate-in duration-200',
              props.class,
            )
          "
        >
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

type ToastType = 'success' | 'error' | 'warning' | 'info'

type ToastItem = {
  id: string
  message: string
  type: ToastType
}

const items = ref<ToastItem[]>([])

function show(message: string, type: ToastType = 'success', duration: number = 3000) {
  const id = String(Date.now() + Math.random())
  items.value = [...items.value, { id, message, type }]
  window.setTimeout(() => {
    items.value = items.value.filter((t) => t.id !== id)
  }, duration)
}

function onToastEvent(e: Event) {
  const ce = e as CustomEvent<{ message: string; type?: ToastType; duration?: number }>
  const msg = ce.detail?.message
  const type = ce.detail?.type || 'success'
  const duration = ce.detail?.duration || 3000
  if (msg) show(msg, type, duration)
}

function getToastClasses(type: ToastType) {
  switch (type) {
    case 'success':
      return {
        container: 'border-emerald-200 bg-emerald-50/95',
        text: 'text-emerald-900'
      }
    case 'error':
      return {
        container: 'border-red-200 bg-red-50/95',
        text: 'text-red-900'
      }
    case 'warning':
      return {
        container: 'border-yellow-200 bg-yellow-50/95',
        text: 'text-yellow-900'
      }
    case 'info':
      return {
        container: 'border-blue-200 bg-blue-50/95',
        text: 'text-blue-900'
      }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('app:toast', onToastEvent as EventListener)
}

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('app:toast', onToastEvent as EventListener)
  }
})

const visible = computed(() => items.value.length > 0)
</script>

<template>
  <Teleport to="body">
    <div v-show="visible" class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60]">
      <div class="space-y-2">
        <div
          v-for="t in items"
          :key="t.id"
          :class="['min-w-[260px] max-w-[520px] rounded-xl border px-4 py-3 shadow-lg backdrop-blur', getToastClasses(t.type).container]"
        >
          <div :class="['text-sm font-medium', getToastClasses(t.type).text]">{{ t.message }}</div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

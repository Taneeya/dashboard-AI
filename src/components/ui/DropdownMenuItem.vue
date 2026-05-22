<script setup lang="ts">
import { inject } from 'vue'
import { cn } from '../../lib/utils'
import { DropdownMenuKey } from './dropdown-context'

const props = withDefaults(
  defineProps<{
    class?: string
  }>(),
  {
    class: '',
  },
)

const emit = defineEmits<{ (e: 'select'): void }>()
const menu = inject(DropdownMenuKey, null)

function onSelect() {
  emit('select')
  menu?.setOpen(false)
}
</script>

<template>
  <button
    type="button"
    :class="
      cn(
        'w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50',
        props.class,
      )
    "
    @click="onSelect"
  >
    <slot />
  </button>
</template>

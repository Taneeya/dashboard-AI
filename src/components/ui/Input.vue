<script setup lang="ts">
import { cn } from '../../lib/utils'

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: string
    placeholder?: string
    disabled?: boolean
    class?: string | string[]
    min?: string | number
    max?: string | number
    maxlength?: number
  }>(),
  {
    type: 'text',
    disabled: false,
    class: '',
  },
)

defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', evt: Event): void
  (e: 'input', evt: Event): void
  (e: 'compositionstart', evt: CompositionEvent): void
  (e: 'compositionend', evt: CompositionEvent): void
}>()
</script>

<template>
  <input :type="type"
         :placeholder="placeholder"
         :disabled="disabled"
         :min="min"
         :max="max"
         :maxlength="maxlength"
         :value="modelValue"
         :class="cn(
          'h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs transition-colors',
          'placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600',
          'hover:border-slate-300',
          props.disabled ? 'opacity-50 pointer-events-none' : '',
          props.class,
        )
          "
         @input="(e) => { $emit('update:modelValue', (e.target as HTMLInputElement).value); $emit('input', e) }"
         @change="$emit('change', $event)"
         @compositionstart="$emit('compositionstart', $event as CompositionEvent)"
         @compositionend="$emit('compositionend', $event as CompositionEvent)" />
</template>

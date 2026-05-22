<script setup lang="ts">
import { computed, provide } from 'vue'
import { TabsKey } from './tabs-context'

const props = withDefaults(
  defineProps<{
    modelValue: string
    class?: string
  }>(),
  {
    class: '',
  },
)

const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()

const valueRef = computed({
  get: () => props.modelValue,
  set: (v: string) => emit('update:modelValue', v),
})

provide(TabsKey, {
  value: valueRef,
  setValue: (v) => emit('update:modelValue', v),
})
</script>

<template>
  <div :class="props.class">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import DateInput from './DateInput.vue'

interface Props {
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})

const emits = defineEmits<{
  'change': [value: string],
}>()
// 使用 defineModel 绑定独立的 startDate 和 endDate
const startDate = defineModel<string>('startDate', { default: '' })
const endDate = defineModel<string>('endDate', { default: '' })

// 开始日期的最大值（不能晚于结束日期）
const startDateMax = computed(() => endDate.value || undefined)

// 结束日期的最小值（不能早于开始日期）
const endDateMin = computed(() => startDate.value || undefined)
</script>

<template>
  <div class="relative inline-block">
    <div class="date-range-input border border-slate-200 rounded-lg hover:border-slate-300 transition-all"
         :class="{ 'is-disabled': disabled }">
      <DateInput v-model="startDate"
                 :disabled="disabled"
                 :max="startDateMax"
                 no-border
                 @change="(value) => emits('change', value)" />
      <span class="text-slate-400 text-sm">-</span>

      <DateInput v-model="endDate"
                 :disabled="disabled"
                 :min="endDateMin"
                 no-border
                 @change="(value) => emits('change', value)" />
    </div>
  </div>
</template>

<style scoped>
.date-range-input {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 2.25rem;
  padding: 0 0.5rem;
}

.date-range-input:focus-within {
  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color);
  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000);
  --tw-ring-color: var(--primary);
  border-color: var(--primary);
}

.date-range-input.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>

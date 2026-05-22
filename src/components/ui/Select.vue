<script setup lang="ts">
import { cn } from '../../lib/utils'

type Option = { label: string; value: string; address?: string }
type OptionGroup = { label: string; options: Option[] }

const props = withDefaults(
  defineProps<{
    modelValue: string
    options?: Option[]
    groups?: OptionGroup[]
    placeholder?: string
    class?: string
  }>(),
  {
    placeholder: '',
    class: '',
  },
)

defineEmits<{ (e: 'update:modelValue', value: string): void }>()
</script>

<template>
  <select
    :value="props.modelValue"
    :class="
      cn(
        'h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-xs transition-colors',
        'focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600',
        'hover:border-slate-300',
        props.class,
      )
    "
    @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>

    <!-- 支持分组 -->
    <template v-if="groups && groups.length > 0">
      <optgroup v-for="group in groups" :key="group.label" :label="group.label">
        <option v-for="opt in group.options" :key="opt.value" :value="opt.value">
          {{ opt.label }}{{ opt.address ? ` - ${opt.address}` : '' }}
        </option>
      </optgroup>
    </template>

    <!-- 不分组的选项 -->
    <option v-else v-for="opt in options" :key="opt.value" :value="opt.value">
      {{ opt.label }}{{ opt.address ? ` - ${opt.address}` : '' }}
    </option>
  </select>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { cn } from '../../lib/utils'
import { TabsKey } from './tabs-context'

const props = withDefaults(
  defineProps<{
    value: string
    class?: string
  }>(),
  {
    class: '',
  },
)

const tabs = inject(TabsKey, null)

const isActive = computed(() => (tabs ? tabs.value.value === props.value : false))

function onClick() {
  tabs?.setValue(props.value)
}
</script>

<template>
  <button
    type="button"
    :data-state="isActive ? 'active' : 'inactive'"
    :class="cn('h-9 px-4 rounded-md text-sm font-semibold transition-colors', props.class)"
    @click="onClick"
  >
    <slot />
  </button>
</template>

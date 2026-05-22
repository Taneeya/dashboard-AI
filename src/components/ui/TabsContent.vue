<script setup lang="ts">
import { computed, inject } from 'vue'
import { TabsKey } from './tabs-context'

const props = defineProps<{ value: string }>()
const tabs = inject(TabsKey, null)

const isActive = computed(() => (tabs ? tabs.value.value === props.value : false))
</script>

<template>
  <div v-show="isActive">
    <slot />
  </div>
</template>

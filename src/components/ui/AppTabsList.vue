<script setup lang="ts">
import { cn } from '../../lib/utils'
import TabsList from './TabsList.vue'

const props = defineProps<{ class?: string }>()
</script>

<template>
  <TabsList :class="cn('bg-transparent border-0 p-0 h-auto gap-3 shadow-none', props.class)">
    <slot />
  </TabsList>
</template>

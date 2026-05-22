<script setup lang="ts">
import { cn } from '../../lib/utils'
import TabsTrigger from './TabsTrigger.vue'

const props = defineProps<{ value: string; class?: string }>()
</script>

<template>
  <TabsTrigger
    :value="props.value"
    :class="cn(
      'px-4 h-9 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-600',
      'transition-all hover:bg-slate-50 inline-flex items-center gap-2 whitespace-nowrap',
      'data-[state=active]:[background:var(--brand-gradient)] data-[state=active]:text-white',
      'data-[state=active]:font-bold data-[state=active]:border-0',
      'data-[state=active]:hover:opacity-90',
      props.class,
    )"
  >
    <slot />
  </TabsTrigger>
</template>

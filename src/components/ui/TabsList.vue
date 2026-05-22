<script setup lang="ts">
import { cn } from '../../lib/utils'

const props = withDefaults(
  defineProps<{
    class?: string
  }>(),
  {
    class: '',
  },
)
</script>

<template>
  <div
    :class="
      cn(
        'inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>

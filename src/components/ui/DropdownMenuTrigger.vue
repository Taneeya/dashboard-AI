<script setup lang="ts">
import { inject } from 'vue'
import { DropdownMenuKey } from './dropdown-context'

const menu = inject(DropdownMenuKey, null)

function toggle() {
  if (!menu) return
  menu.setOpen(!menu.open.value)
}
</script>

<template>
  <div @click="toggle">
    <slot />
  </div>
</template>

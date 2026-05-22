<script setup lang="ts">
import { provide, ref } from 'vue'
import { DropdownMenuKey } from './dropdown-context'

const open = ref(false)
function setOpen(v: boolean) {
  open.value = v
}

provide(DropdownMenuKey, { open, setOpen })
</script>

<template>
  <div class="relative inline-block">
    <slot />
  </div>
</template>

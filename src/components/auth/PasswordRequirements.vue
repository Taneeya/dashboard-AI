<script setup lang="ts">
import { computed } from 'vue'
import { AlertCircle, CheckCircle2 } from 'lucide-vue-next'
import { passwordRequirements } from '../../services/auth/password'

interface Props {
  password: string
}

const props = defineProps<Props>()

const requirements = computed(() => passwordRequirements(props.password))
</script>

<template>
  <div class="bg-slate-50 p-3 rounded-md space-y-2">
    <div class="text-sm font-semibold text-slate-700">{{ $t('password.requirementsTitle') }}</div>
    <div class="space-y-1.5">
      <div v-for="req in requirements"
           :key="req.text"
           class="flex items-center gap-2 text-sm">
        <CheckCircle2 v-if="req.met"
                      class="w-4 h-4 text-green-500" />
        <AlertCircle v-else
                     class="w-4 h-4 text-slate-400" />
        <span :class="req.met ? 'text-green-600' : 'text-slate-600'">{{ req.text }}</span>
      </div>
    </div>
  </div>
</template>

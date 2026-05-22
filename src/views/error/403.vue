<script setup lang="ts">
import { onMounted } from 'vue';
import { toast } from '../../composables/useToast';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

onMounted(() => {
  toast(t('error.pageNotFoundDesc'));
})

</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center px-4">
    <div class="max-w-2xl w-full text-center">

      <!-- 描述文字 -->
      <p class="text-lg text-slate-600 mb-8 max-w-md mx-auto">
        {{ $t('error.pageNotFoundDesc') || '無鏈上權限請聯繫管理員' }}
      </p>
      <!-- 装饰元素 -->
      <div class="mt-16 flex items-center justify-center gap-3 text-slate-400">
        <div class="w-12 h-px bg-slate-300"></div>
        <div class="text-sm font-medium">{{ $t('app.title') || 'Asset Management' }}</div>
        <div class="w-12 h-px bg-slate-300"></div>
      </div>
    </div>
  </div>
</template>

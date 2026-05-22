<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Home, ArrowLeft } from 'lucide-vue-next'

const router = useRouter()

function goHome() {
  router.push('/')
}

function goBack() {
  router.back()
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center px-4">
    <div class="max-w-2xl w-full text-center">
      <!-- 404 大号显示 -->
      <div class="relative mb-8">
        <div class="text-[180px] font-black text-slate-200 leading-none select-none">
          404
        </div>
        <div class="absolute inset-0 flex items-center justify-center">
          <div class="text-6xl">🔍</div>
        </div>
      </div>

      <!-- 主标题 -->
      <h1 class="text-3xl font-bold text-slate-800 mb-4">
        {{ $t('error.pageNotFound') || '页面未找到' }}
      </h1>

      <!-- 描述文字 -->
      <p class="text-lg text-slate-600 mb-8 max-w-md mx-auto">
        {{ $t('error.pageNotFoundDesc') || '抱歉，您访问的页面不存在或您没有访问权限。' }}
      </p>

      <!-- 操作按钮 -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <button
          @click="goBack"
          class="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 hover:border-slate-400 transition-all active:scale-95 min-w-[160px]"
        >
          <ArrowLeft class="w-5 h-5" />
          <span>{{ $t('common.back') || '返回' }}</span>
        </button>

        <button
          @click="goHome"
          class="inline-flex items-center gap-2 px-6 py-3 bg-[#1296db] text-white rounded-lg font-medium hover:bg-[#0d7ab8] transition-all active:scale-95 min-w-[160px]"
        >
          <Home class="w-5 h-5" />
          <span>{{ $t('common.home') || '返回首页' }}</span>
        </button>
      </div>

      <!-- 装饰元素 -->
      <div class="mt-16 flex items-center justify-center gap-3 text-slate-400">
        <div class="w-12 h-px bg-slate-300"></div>
        <div class="text-sm font-medium">{{ $t('app.title') || 'Asset Management' }}</div>
        <div class="w-12 h-px bg-slate-300"></div>
      </div>
    </div>
  </div>
</template>

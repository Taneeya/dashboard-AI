<script setup lang="ts"></script>

<template>
  <div class="relative min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100">
    <!-- 左上角标题 -->
    <div class="absolute top-0 left-0 h-14 flex items-center gap-3 pl-6 z-10">
      <div class="w-8 h-8 flex-shrink-0">
        <img src="../../assets/cube.png" alt="Asset Management" class="w-full h-full rounded-full" />
      </div>
      <h1 class="text-xl sm:text-2xl font-bold text-slate-600">{{ $t('app.title') }}</h1>
    </div>

    <!-- 右上角语言切换 - 已隐藏 -->
    <!-- <div class="absolute top-0 right-0 h-14 flex items-center pr-6 z-10">
      <button
        type="button"
        class="relative h-7 px-3 rounded-full border-2 border-[#1296db] bg-[#1296db]/10 hover:bg-[#80cef7] hover:shadow-lg transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 overflow-hidden"
        :aria-label="$t('common.language')"
        @click="cycleLocale"
      >
        <div
          class="flex items-center justify-center gap-1.5 transition-all duration-300"
          :class="{ 'animate-spin-once': isRotating }"
        >
          <span
            v-for="(locale, index) in sortedLocales"
            :key="locale"
            class="font-bold transition-all duration-300 leading-none"
            :class="{
              'text-[#1296db] text-sm': index === 0,
              'text-[#1296db]/30 text-xs': index !== 0
            }"
          >
            {{ localeChip(locale as AppLocale) }}
          </span>
        </div>
      </button>
    </div> -->

    <div class="relative z-10 w-full flex justify-center">
      <slot />
    </div>
  </div>
</template>

<style scoped>
@keyframes spin-once {
  0% {
    transform: rotateX(0deg);
    opacity: 1;
  }
  50% {
    transform: rotateX(90deg);
    opacity: 0.3;
  }
  100% {
    transform: rotateX(180deg);
    opacity: 1;
  }
}

.animate-spin-once {
  animation: spin-once 0.4s ease-in-out;
}
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
import type { DistributionPool } from '../../types/asset'
import { formatCurrencyUSD } from '../../lib/format'
import DropdownMenu from '../ui/DropdownMenu.vue'
import DropdownMenuTrigger from '../ui/DropdownMenuTrigger.vue'
import DropdownMenuContent from '../ui/DropdownMenuContent.vue'
import DropdownMenuItem from '../ui/DropdownMenuItem.vue'
import CopyButton from '../ui/CopyButton.vue'
import Skeleton from '../ui/Skeleton.vue'

const props = defineProps<{
  pool: DistributionPool
  pools: DistributionPool[]
  typeLabel: string
  poolDisplayName?: (pool: DistributionPool) => string
  typeDisplayName?: string // 新增：用于显示类型的中文名称
  loading?: boolean
}>()

const emit = defineEmits<{ (e: 'select', pool: DistributionPool): void }>()

function displayName(p: DistributionPool) {
  return props.poolDisplayName ? props.poolDisplayName(p) : p.name
}

function poolValues(p: DistributionPool) {
  // 优先使用 API 返回的汇总数据
  if (p.totalBalance !== undefined && p.totalPendingAmount !== undefined && p.totalAvailable !== undefined) {
    return {
      totalFiat: p.totalBalance,
      lockedFiat: p.totalPendingAmount,
      availableFiat: p.totalAvailable
    }
  }

  // 降级方案：通过遍历 balances 计算
  let totalFiat = 0
  let availableFiat = 0
  let lockedFiat = 0
  for (const b of p.balances) {
    totalFiat += b.total * b.unitPrice
    availableFiat += b.available * b.unitPrice
    lockedFiat += b.locked * b.unitPrice
  }
  return { totalFiat, availableFiat, lockedFiat }
}

const values = computed(() => poolValues(props.pool))

/**
 * 根据金额长度自动计算合适的字体大小类
 * @param value 金额数值
 * @returns Tailwind CSS 字体大小类名
 */
function getAdaptiveFontSize(value: number): string {
  const formatted = formatCurrencyUSD(value)
  const length = formatted.length

  // 根据金额字符串长度选择合适的字体大小
  // 短金额（< 10 字符）：$1,234.56
  if (length < 10) {
    return 'text-lg sm:text-2xl md:text-3xl lg:text-4xl'
  }
  // 中等金额（10-14 字符）：$1,234,567.89
  else if (length < 14) {
    return 'text-base sm:text-xl md:text-2xl lg:text-3xl'
  }
  // 长金额（14-18 字符）：$123,456,789.99
  else if (length < 18) {
    return 'text-sm sm:text-lg md:text-xl lg:text-2xl'
  }
  // 超长金额（≥ 18 字符）：$1,234,567,890.12
  else {
    return 'text-xs sm:text-base md:text-lg lg:text-xl'
  }
}

// 计算每个金额的自适应字体大小
const totalFontSize = computed(() => getAdaptiveFontSize(values.value.totalFiat))
const availableFontSize = computed(() => getAdaptiveFontSize(values.value.availableFiat))
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200">
    <!-- 响应式头部容器 -->
    <div class="py-5 px-4 sm:px-6 border-b border-slate-100">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <!-- 左侧信息区 - 响应式换行 -->
        <div class="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <!-- 1. 名称 -->
          <h2 class="text-lg sm:text-xl font-bold text-slate-800 truncate max-w-[200px] sm:max-w-none">
            {{ displayName(pool) }}
          </h2>

          <!-- 2. 类型（中文翻译） -->
          <div v-if="typeDisplayName"
               class="px-2.5 sm:px-3 py-1 rounded-lg border bg-blue-50 border-blue-200 shrink-0">
            <span class="text-xs sm:text-sm font-medium text-blue-700 whitespace-nowrap">
              {{ typeDisplayName }}
            </span>
          </div>

          <!-- 3. 链名称 -->
          <div class="px-2.5 sm:px-3 py-1 rounded-lg border bg-slate-50 border-slate-200 shrink-0">
            <span class="text-xs sm:text-sm font-medium text-slate-700 whitespace-nowrap">
              {{ pool.chainName }}
            </span>
          </div>

          <!-- 4. 地址 - 响应式显示 -->
          <div class="flex items-center gap-1 bg-slate-50 px-2.5 sm:px-3 py-1 rounded-lg border border-slate-100 min-w-0 max-w-full sm:max-w-[300px]">
            <span class="text-xs sm:text-sm font-mono text-slate-600 truncate">
              {{ pool.address }}
            </span>
            <CopyButton :text="pool.address" class="shrink-0"></CopyButton>
          </div>
        </div>

        <!-- 右侧下拉按钮 - 固定在右侧 -->
        <div class="shrink-0 self-end sm:self-auto">
          <DropdownMenu>
            <DropdownMenuTrigger>
              <button type="button"
                      class="bg-brand-gradient px-4 sm:px-5 py-2 rounded-xl text-white text-sm font-semibold shadow-md shadow-slate-900/15 hover:shadow-lg hover:shadow-slate-900/20 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2">
                <ChevronDown class="w-4 h-4 text-white" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end"
                                 side="bottom"
                                 :side-offset="8"
                                 :collision-padding="16"
                                 class="w-60">
              <DropdownMenuItem v-for="p in pools"
                                :key="p.id"
                                class="h-11 justify-between"
                                @select="emit('select', p)">
                <span class="font-semibold text-slate-900">{{ displayName(p) }}</span>
                <span v-if="p.id === pool.id"
                      class="text-xs text-slate-500">{{ $t('common.current') }}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>

    <!-- 金额展示区 - 响应式布局 + 自适应字体 -->
    <div class="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
      <!-- 总资产 -->
      <div class="min-w-0 overflow-hidden">
        <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">
          {{ $t('asset.pool.total') }}
        </p>
        <Skeleton v-if="props.loading" class="h-9 w-36 mt-1" />
        <p v-else :class="[totalFontSize, 'font-bold text-slate-900 break-words transition-all duration-200']">
          {{ formatCurrencyUSD(values.totalFiat) }}
        </p>
      </div>

      <!-- 锁仓资产 -->
      <div class="min-w-0 overflow-hidden">
        <!-- <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">
          {{ $t('asset.pool.locked') }}
        </p> -->
        <!-- <p :class="[lockedFontSize, 'font-bold text-amber-500 break-words transition-all duration-200']">
          {{ formatCurrencyUSD(values.lockedFiat) }}
        </p> -->
      </div>

      <!-- 可用资产 -->
      <div class="min-w-0 overflow-hidden sm:col-span-2 md:col-span-1">
        <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">
          {{ $t('asset.pool.available') }}
        </p>
        <Skeleton v-if="props.loading" class="h-9 w-36 mt-1" />
        <p v-else :class="[availableFontSize, 'font-bold text-emerald-600 break-words transition-all duration-200']">
          {{ formatCurrencyUSD(values.availableFiat) }}
        </p>
      </div>
    </div>

    <slot />
  </div>
</template>

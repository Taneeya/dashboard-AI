<script setup lang="ts">
import type { DistributionPool, TokenType } from '../../types/asset'
import { formatNumber } from '../../lib/format'
import { ASSET_PERMISSIONS } from '../../config/permissions'

import Button from "../ui/Button.vue"
import Skeleton from "../ui/Skeleton.vue"

const props = defineProps<{
  pool: DistributionPool
  actionLabel: string
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'action', payload: { token: TokenType; available: number; tokenId?: number }): void
}>()

const gradients: Record<string, string> = {
  ArbitrumETH: 'bg-gradient-to-br from-blue-500 to-cyan-600',
  GMHT: 'bg-gradient-to-br from-slate-700 to-slate-900',
  GMT: 'bg-gradient-to-br from-emerald-500 to-teal-600',
  GMW: 'bg-gradient-to-br from-orange-500 to-red-600',
}

function tokenGradient(token: TokenType) {
  return gradients[token] || 'bg-gradient-to-br from-slate-700 to-slate-900'
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left">
      <thead class="bg-slate-50/50 border-y border-slate-100">
        <tr>
          <th class="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{{
            $t('asset.balance.columns.token') }}</th>
          <th class="px-6 pr-12 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{{
            $t('asset.balance.columns.total') }}</th>
          <!-- <th class="px-6 pr-12 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{{
            $t('asset.balance.columns.locked') }}</th> -->
          <th class="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{{
            $t('asset.balance.columns.available') }}</th>
          <th class="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">{{
            $t('asset.balance.columns.action') }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <!-- 骨架行：loading 且无数据时展示 -->
        <template v-if="props.loading && pool.balances.length === 0">
          <tr v-for="i in 3" :key="i">
            <td class="px-6 py-5">
              <div class="flex items-center gap-3">
                <Skeleton class="w-10 h-10 rounded-full shrink-0" />
                <Skeleton class="h-4 w-14" />
              </div>
            </td>
            <td class="px-6 pr-12 py-5 text-right">
              <Skeleton class="h-5 w-24 ml-auto" />
            </td>
            <td class="px-6 py-5 text-right">
              <Skeleton class="h-5 w-24 ml-auto" />
            </td>
            <td class="px-6 py-5 text-center">
              <Skeleton class="h-9 w-20 mx-auto rounded-xl" />
            </td>
          </tr>
        </template>

        <tr v-else v-for="b in pool.balances"
            :key="b.token"
            class="hover:bg-slate-50/50 transition-colors">
          <td class="px-6 py-5">
            <div class="flex items-center gap-3">
              <div :class="tokenGradient(b.token) +
                ' w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg'
                ">
                {{ b.token.charAt(0) }}
              </div>
              <span class="font-bold text-slate-800">{{ b.token }}</span>
            </div>
          </td>
          <td class="px-6 pr-12 py-5 text-right">
            <span class="font-bold text-slate-900 text-lg">{{ formatNumber(b.total) }}</span>
          </td>
          <!-- <td class="px-6 pr-12 py-5 text-right">
            <span class="font-bold text-amber-500 text-lg">{{ formatNumber(b.locked) }}</span>
          </td> -->
          <td class="px-6 py-5 text-right">
            <span class="font-bold text-emerald-600 text-lg">{{ formatNumber(b.available) }}</span>
          </td>
          <td class="px-6 py-5 text-center">
            <Button v-perms="ASSET_PERMISSIONS.MANAGE"
                    type="button"
                    class="bg-brand-gradient px-6 py-2 rounded-xl "
                    @click="emit('action', b)">
              {{ actionLabel }}
            </Button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

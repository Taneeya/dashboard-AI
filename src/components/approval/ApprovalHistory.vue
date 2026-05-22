<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Component } from 'vue'
import { formatTimeShort } from '@/lib/utils'
import type { ControllerReviewRecordListItem } from '@/api'

interface Props {
  /** 审核人列表 */
  approvers?: ControllerReviewRecordListItem[]
  /** 标题（可选） */
  title?: string
  /** 图标组件（可选） */
  icon?: Component
}

const props = defineProps<Props>()

const totalApprovers = computed(() => {
  return props.approvers?.length || 0
})

const { t } = useI18n()

/**
 * 已通过的审核人
 */
const approveList = computed(() =>
  props.approvers?.filter((a) => a.status?.toLowerCase() === 'approved')
)

/**
 * 已拒绝的审核人
 */
const rejectList = computed(() =>
  props.approvers?.filter((a) => a.status?.toLowerCase() === 'rejected')
)

/**
 * 待审核的审核人
 */
const pendingList = computed(() =>
  props.approvers?.filter((a) => a.status?.toLowerCase() === 'pending')
)
</script>

<template>
  <div class="rounded-lg border border-slate-200 p-5 space-y-4">
    <!-- 标题区域 -->
    <div v-if="title || icon"
         class="flex items-center gap-2">
      <component :is="icon"
                 v-if="icon"
                 class="w-4 h-4 text-slate-500" />
      <div v-if="title"
           class="text-sm font-semibold text-slate-900">{{ title }}</div>
    </div>

    <!-- 审核历史内容 -->
    <div class="space-y-4" v-if="totalApprovers">
      <!-- 已通过列表 -->
      <div>
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-slate-500">
            {{ t('approval.detail.approvedCount', {
              approved: approveList?.length,
              total: totalApprovers
            }) }}
          </span>
        </div>
        <div v-if="approveList?.length"
             class="relative pl-4">
          <!-- 时间线 -->
          <div class="absolute left-[5px] top-2 bottom-2 w-0.5 bg-emerald-200" />
          <div class="space-y-3">
            <div v-for="a in approveList"
                 :key="a.id"
                 class="relative flex items-center gap-3">
              <!-- 时间线节点 -->
              <div
                   class="absolute left-[-15px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white shadow-sm z-10" />
              <div class="flex items-center justify-between flex-1">
                <span
                      class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700">
                  {{ a.userName }}
                </span>
                <span class="text-xs text-slate-400">
                  {{ a.createdAt ? formatTimeShort(a.createdAt) : '-' }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <span v-else
              class="text-sm text-slate-400">{{ t('common.none') }}</span>
      </div>

      <!-- 待审核列表 -->
      <div v-if="pendingList?.length">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-slate-500">
            {{ t('approval.detail.pendingCount', { pending: pendingList.length }) }}
          </span>
        </div>
        <div class="flex flex-wrap gap-2">
          <span v-for="a in pendingList"
                :key="a.id"
                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600">
            {{ a.userName }}
          </span>
        </div>
      </div>

      <!-- 已拒绝列表 -->
      <div v-if="rejectList?.length">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-slate-500">
            {{ t('approval.detail.rejectedCount', { rejected: rejectList.length }) }}
          </span>
        </div>
        <div class="relative pl-4">
          <!-- 时间线 -->
          <div class="absolute left-[5px] top-2 bottom-2 w-0.5 bg-red-200" />
          <div class="space-y-3">
            <div v-for="a in rejectList"
                 :key="a.id"
                 class="relative flex items-center gap-3">
              <!-- 时间线节点 -->
              <div
                   class="absolute left-[-15px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white shadow-sm z-10" />
              <div class="flex items-center justify-between flex-1">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-50 text-red-700">
                  {{ a.userName }}
                </span>
                <span class="text-xs text-slate-400">
                  {{ a.createdAt ? formatTimeShort(a.createdAt) : '-' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Rocket, Info, FileText, ClipboardCheck } from 'lucide-vue-next'
import Drawer from '../ui/HKDrawer.vue'
import type { DistributionRecord } from '../../types/asset'
import { formatDateTimeHK } from '../../lib/utils'

import DetailFieldList from '@/components/approval/DetailFieldList/index.vue'
import ApprovalHistory from '../approval/ApprovalHistory.vue'
import CopyButton from '../ui/CopyButton.vue'
import QueueExcelButton from '../ui/QueueExcelButton.vue'
import { getExecutionStatusColorMap, getExecutionStatusI18nKeyMap } from '@/enums/asset'

const props = defineProps<{ open: boolean; record: DistributionRecord | null }>()

const modelValue = defineModel('open')


const { t } = useI18n()

function getQueueId(record: DistributionRecord | null): number | undefined {
  if (!record) return undefined

  const payload = (record.payload || {}) as unknown as Record<string, unknown>
  const raw = payload.queueId ?? payload.QueueId ?? payload.taskQueueId ?? record.distributionId
  if (raw == null || raw === '') return undefined
  return Number(raw)
}

const queueId = computed(() => getQueueId(props.record))

</script>

<template>
  <Drawer :title="t('asset.distributionRecord.title')"
          v-model="modelValue">
    <div v-if="record">
      <div class="flex-1 px-5 pb-5 space-y-3 pt-4">
        <div class="rounded-lg border border-slate-200 p-5 space-y-4">
          <div class="flex items-center gap-2">
            <Rocket class="w-4 h-4 text-slate-500" />
            <div class="text-sm font-semibold text-slate-900">
              {{ t('asset.distributionRecord.executionStatus') }}</div>
          </div>
          <div class="flex items-center justify-between"
               :class="getExecutionStatusColorMap(record?.executionStatus?.status)">
            <span class="text-sm font-medium">
              {{ t(getExecutionStatusI18nKeyMap(record?.executionStatus?.status)) }}（{{
                record?.executionStatus?.completedPercentage || 0 }}%）
            </span>
            <span class="text-sm text-slate-700">
              {{ record.executionStatus?.completedCount || '-' }}
            </span>
          </div>
        </div>

        <div class="rounded-lg border border-slate-200 p-5 space-y-4">
          <div class="flex items-center gap-2">
            <Info class="w-4 h-4 text-slate-500" />
            <div class="text-sm font-semibold text-slate-900">
              {{ t('asset.distributionRecord.basicInfo') }}
            </div>
          </div>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('asset.distributionRecord.taskId') }}</span>
              <div class="flex items-center gap-1">
                <span class="text-sm font-medium text-slate-900 font-mono">{{ record.id }}</span>
                <CopyButton :text="record.id"></CopyButton>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('asset.distributionRecord.taskType') }}</span>
              <span class="text-sm font-medium text-slate-900">
                {{ record.type === 'instant' ? t('asset.distributionType.instant') : t('asset.distributionType.vesting')
                }}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('asset.distributionRecord.applicant') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ record.createdBy || '-' }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('asset.distributionRecord.launchTime') }}</span>
              <span class="text-sm font-medium text-slate-900">
                {{ formatDateTimeHK(record.launchTime) }}
              </span>
            </div>
          </div>
        </div>
        <!-- 任务信息 -->
        <DetailFieldList :data="record.payload"
                         :title="t('approval.detail.taskInfo')"
                         :icon="FileText">
          <template v-if="queueId"
                    #footer>
            <QueueExcelButton :queue-id="queueId" />
          </template>
        </DetailFieldList>
        <!-- 审核历史 -->
        <ApprovalHistory :approvers="record.reviewRecords"
                         :title="t('approval.detail.auditHistory')"
                         :icon="ClipboardCheck" />

      </div>
    </div>
  </Drawer>
</template>

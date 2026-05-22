<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Info, FileText, ClipboardCheck } from 'lucide-vue-next'
import HKDrawer from '../ui/HKDrawer.vue'
import Button from '../ui/Button.vue'
import DetailFieldList from './DetailFieldList/index.vue'
import ApprovalHistory from './ApprovalHistory.vue'
import type { ApprovalRecord, ApprovalType } from '../../types/approval'
import { formatDateTimeHK } from '../../lib/utils'
import CopyButton from '../ui/CopyButton.vue'
import QueueExcelButton from '../ui/QueueExcelButton.vue'

const props = defineProps<{ open: boolean; record: ApprovalRecord | null }>()
const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'approve', record: ApprovalRecord): void
  (e: 'reject', record: ApprovalRecord): void
}>()

const modelValue = defineModel('open')
const { t } = useI18n()

function typeLabel(type: ApprovalType, record: ApprovalRecord) {
  // drawer values are backend-returned data; do not i18n
  return record.typeText || type
}

const canAct = computed(() => {
  if (!props.record) return false
  return props.record.status === 'pending' && props.record.currentUserStatus === 'pending'
})


/** 從審批詳情 payload 解析任務隊列 ID，供導出 Excel */
function taskQueueIdFromDetail(detail: ApprovalRecord['detail'] | undefined): number | undefined {
  if (!detail || typeof detail !== 'object') return undefined
  const o = detail as unknown as Record<string, unknown>
  const raw = o.DistributionID 
  if (raw == null || raw === '') return undefined
  return  Number(raw)
}

const taskQueueId = computed(() => taskQueueIdFromDetail(props.record?.detail))
</script>

<template>
  <HKDrawer :title="t('approval.detail.title')"
            v-model="modelValue">
    <div v-if="record">
      <div class="flex-1 overflow-y-auto px-5 pb-5 space-y-3 pt-4">
        <div class="rounded-lg border border-slate-200 p-5 space-y-4">
          <div class="flex items-center gap-2">
            <Info class="w-4 h-4 text-slate-500" />
            <div class="text-sm font-semibold text-slate-900">{{ t('approval.detail.basicInfo') }}</div>
          </div>

          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('approval.detail.taskId') }}</span>
              <div class="flex items-center gap-1">
                <span class="text-sm font-medium text-slate-900 font-mono">{{ record.approvalNo }}</span>
                <CopyButton :text="record.approvalNo"></CopyButton>
              </div>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('approval.detail.taskType') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ typeLabel(record.type, record) }}</span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('approval.detail.initiator') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ record.applicant }}</span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('approval.detail.launchedAt') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ formatDateTimeHK(record.applyTime) }}</span>
            </div>
            <!-- <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('approval.detail.status') }}</span>
              <span class="px-2 py-1 rounded-full text-xs font-semibold"
                    :class="statusPill(record.status).cls">
                {{ record.statusText }}
              </span>
            </div> -->
          </div>
        </div>

        <!-- 任务信息 -->
        <DetailFieldList :data="record.detail"
                         :title="t('approval.detail.taskInfo')"
                         :icon="FileText">
          <template v-if="taskQueueId"
                    #footer>
            <QueueExcelButton :queue-id="taskQueueId" />
          </template>
        </DetailFieldList>

        <!-- 审核历史 -->
        <ApprovalHistory :approvers="record.reviewRecords"
                         :title="t('approval.detail.auditHistory')"
                         :icon="ClipboardCheck" />
      </div>

    </div>
    <template #footer v-if="record">
      <div class="px-5 py-4 border-t border-slate-200 bg-white">
        <div v-if="canAct"
             class="flex items-center justify-end gap-2">
          <Button class="bg-emerald-600 hover:bg-emerald-700"
                  @click="emit('approve', record)">
            {{ t('approval.detail.approve') }}
          </Button>
          <Button class="bg-red-600 hover:bg-red-700"
                  @click="emit('reject', record)">
            {{ t('approval.detail.reject') }}
          </Button>
        </div>
        <div v-else
             class="text-sm text-slate-500 flex items-center justify-end">
          <span v-if="record.currentUserStatus !== 'pending'">{{ t('approval.detail.currentUserHandled') }}</span>
          <span v-else-if="record.status !== 'pending'">{{ t('approval.detail.approvalEnded') }}</span>
        </div>
      </div>
    </template>
  </HKDrawer>
</template>

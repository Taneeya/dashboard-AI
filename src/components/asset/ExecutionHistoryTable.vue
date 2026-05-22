<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from '../ui/Button.vue'
import Tag from '../ui/Tag.vue'
import DateRangePicker from '../ui/DateRangePicker.vue'
import DataTable from '../ui/DataTable.vue'
import type { TableColumn } from '../ui/DataTable.vue'
import Pagination from '../ui/Pagination.vue'
import Skeleton from '../ui/Skeleton.vue'
import { formatDateTimeHK } from '../../lib/utils'
import { formatNumber } from '../../lib/format'
import type { DistributionRecord, MultisigRecord } from '../../types/asset'
import { getApprovalStatusI18nKey } from '../../enums/approval'
import { getApprovalStatusVariant } from '../../utils/tagVariant'
import { AssetExecutionTypeI18nKeyMap, type AssetExecutionTypeEnumType } from '../../enums/asset'

type Mode = 'multisig' | 'distribution'

const props = defineProps<{
  mode: Mode
  multisigHistory: MultisigRecord[]
  distributionHistory: DistributionRecord[]
  addressLabel?: (address: string) => string
  loading?: boolean
}>()

const emit = defineEmits<{ (e: 'view-distribution', record: DistributionRecord): void }>()

const perPage = 5
const currentPage = ref(1)
const startDate = ref('')
const endDate = ref('')

const { t } = useI18n()

function reset() {
  startDate.value = ''
  endDate.value = ''
  currentPage.value = 1
}

function inDateRange(iso: string) {
  const recordDate = new Date(iso)
  if (startDate.value) {
    const start = new Date(startDate.value)
    if (recordDate < start) return false
  }
  if (endDate.value) {
    const end = new Date(endDate.value)
    end.setHours(23, 59, 59, 999)
    if (recordDate > end) return false
  }
  return true
}

const filteredMultisig = computed(() => props.multisigHistory.filter((r) => inDateRange(r.launchTime)))
const filteredDistribution = computed(() =>
  props.distributionHistory.filter((r) => inDateRange(r.launchTime)),
)

const rowCount = computed(() =>
  props.mode === 'multisig' ? filteredMultisig.value.length : filteredDistribution.value.length,
)

const totalPages = computed(() => Math.max(1, Math.ceil(rowCount.value / perPage)))

const paginatedMultisig = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredMultisig.value.slice(start, start + perPage)
})

const paginatedDistribution = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredDistribution.value.slice(start, start + perPage)
})

const hasFilters = computed(() => startDate.value !== '' || endDate.value !== '')

watch(totalPages, (tp) => {
  if (currentPage.value > tp) currentPage.value = tp
})

function distributionTypeLabel(type: DistributionRecord['type']) {
  // list data comes from backend; do not i18n
  return type
}

// 多签表格列配置
const multisigColumns = computed<TableColumn<MultisigRecord>[]>(() => [
  {
    key: 'launchTime',
    label: t('asset.executionHistory.columns.launchTime'),
    field: 'launchTime',
    formatter: (value) => formatDateTimeHK(value),
    className: 'font-medium text-slate-600',
  },
  {
    key: 'type',
    label: t('asset.executionHistory.columns.type'),
    field: 'type',
    formatter: (value) => t(AssetExecutionTypeI18nKeyMap[value as AssetExecutionTypeEnumType]),
    className: 'font-medium text-slate-900',
  },
  {
    key: 'tokenName',
    label: t('asset.executionHistory.columns.tokenName'),
    field: 'tokenName',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'amount',
    label: t('asset.executionHistory.columns.amount'),
    field: 'amount',
    formatter: (value) => formatNumber(value),
    className: 'font-medium text-slate-900',
  },
  {
    key: 'from',
    label: t('asset.executionHistory.columns.from'),
    field: 'fromName',
    className: 'font-medium text-slate-600 font-mono',
  },
  {
    key: 'to',
    label: t('asset.executionHistory.columns.to'),
    field: 'toName',
    className: 'font-medium text-slate-600 font-mono',
  },
  {
    key: 'applicant',
    label: t('asset.executionHistory.columns.applicant'),
    field: 'applicant',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'status',
    label: t('asset.executionHistory.columns.status'),
    field: 'status',
    align: 'center',
  },
  {
    key: 'record',
    label: t('asset.executionHistory.columns.record'),
    align: 'center',
  },
])

// 分发表格列配置
const distributionColumns = computed<TableColumn<DistributionRecord>[]>(() => [
  {
    key: 'launchTime',
    label: t('asset.executionHistory.columns.launchTime'),
    field: 'launchTime',
    formatter: (value) => formatDateTimeHK(value),
    className: 'font-medium text-slate-600',
  },
  {
    key: 'type',
    label: t('asset.executionHistory.columns.type'),
    field: 'type',
    formatter: (value, row) => row.typeText || distributionTypeLabel(value),
    className: 'font-medium text-slate-900',
  },
  {
    key: 'tokenName',
    label: t('asset.executionHistory.columns.tokenName'),
    field: 'tokenName',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'totalUsers',
    label: t('asset.executionHistory.columns.userCount'),
    field: 'totalUsers',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'totalTokens',
    label: t('asset.executionHistory.columns.totalTokens'),
    field: 'totalTokens',
    formatter: (value) => formatNumber(value),
    className: 'font-medium text-slate-900',
  },
  {
    key: 'createdBy',
    label: t('asset.executionHistory.columns.applicant'),
    field: 'createdBy',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'status',
    label: t('asset.executionHistory.columns.status'),
    field: 'status',
    align: 'center',
  },
  {
    key: 'detail',
    label: t('asset.executionHistory.columns.detail'),
    align: 'center',
  },
])
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
    <div class="list-title-bar flex items-center gap-4">
      <h3 class="list-title">{{ t('asset.executionHistory.title') }}</h3>

      <div class="flex items-center gap-2 flex-wrap ml-auto">
        <DateRangePicker v-model:start-date="startDate"
                         v-model:end-date="endDate"
                         @change="currentPage = 1" />

        <Button variant="outline"
                size="sm"
                class="h-9"
                :disabled="!hasFilters"
                @click="reset">{{ t('common.reset') }}</Button>
      </div>
    </div>

    <!-- 骨架行：loading 时展示 -->
    <template v-if="props.loading">
      <div class="divide-y divide-slate-100">
        <div v-for="i in 4"
             :key="i"
             class="h-16 px-6 flex items-center gap-4">
          <Skeleton class="h-3.5 w-28 shrink-0" />
          <Skeleton class="h-3.5 w-16 shrink-0" />
          <Skeleton class="h-3.5 w-14 shrink-0" />
          <Skeleton class="h-3.5 w-20 shrink-0" />
          <Skeleton class="h-3.5 w-24 shrink-0" />
          <Skeleton class="h-3.5 w-16 ml-auto shrink-0" />
          <Skeleton class="h-6 w-16 rounded-full shrink-0" />
        </div>
      </div>
    </template>

    <template v-else>
      <DataTable v-if="mode === 'multisig'"
                 :data="paginatedMultisig"
                 :columns="multisigColumns"
                 :empty-text="t('asset.executionHistory.empty')"
                 row-height="h-16">
        <!-- 状态列 - 带样式的状态标签 -->
        <template #cell-status="{ row }">
          <Tag :variant="getApprovalStatusVariant(row.status)">
            {{ t(getApprovalStatusI18nKey(row.status)) }}
          </Tag>
        </template>

        <!-- 记录链接列 -->
        <template #cell-record="{ row }">
          <a v-if="row.txHash"
             class="text-sm font-medium text-slate-900 hover:text-[var(--primary)] hover:bg-slate-100 h-8 px-3 rounded inline-flex items-center transition-colors"
             :href="row.txHash"
             target="_blank"
             rel="noreferrer">
            {{ t('common.view') }}
          </a>
          <span v-else
                class="text-sm font-medium text-slate-400">-</span>
        </template>
      </DataTable>

      <DataTable v-else
                 :data="paginatedDistribution"
                 :columns="distributionColumns"
                 :empty-text="t('asset.executionHistory.empty')"
                 row-height="h-16">
        <!-- 执行状态列 - 带样式的状态标签 -->
        <template #cell-status="{ row }">
          <Tag :variant="getApprovalStatusVariant(row.oldStatus)">
            {{ t(getApprovalStatusI18nKey(row.oldStatus)) }}
          </Tag>
        </template>

        <!-- 详情按钮列 -->
        <template #cell-detail="{ row }">
          <Button variant="text"
                  @click="emit('view-distribution', row)">
            {{ t('common.view') }}
          </Button>
        </template>
      </DataTable>
    </template>

    <Pagination v-if="totalPages > 1"
                v-model:page="currentPage"
                :page-size="perPage"
                :total="rowCount" />
  </div>
</template>

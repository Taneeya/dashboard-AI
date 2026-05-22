<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Clock, RefreshCw, Archive } from 'lucide-vue-next'
import Tabs from '../../components/ui/Tabs.vue'
import AppTabsList from '../../components/ui/AppTabsList.vue'
import AppTabsTrigger from '../../components/ui/AppTabsTrigger.vue'
import Button from '../../components/ui/Button.vue'
import Input from '../../components/ui/Input.vue'
import CustomSelect from '../../components/ui/CustomSelect.vue'
import Pagination from '../../components/ui/Pagination.vue'
import Modal from '../../components/ui/Modal.vue'
import DateRangePicker from '../../components/ui/DateRangePicker.vue'
import DataTable from '../../components/ui/DataTable.vue'
import type { TableColumn } from '../../components/ui/DataTable.vue'
import Tag from '../../components/ui/Tag.vue'
import ApprovalDetailDrawer from '../../components/approval/ApprovalDetailDrawer.vue'
import { toast } from '../../composables/useToast'
import { formatDateTimeHK } from '../../lib/utils'
import type { ApprovalRecord, ApprovalType, ApprovalStatus, CurrentUserStatus } from '../../types/approval'
import type {
  ServiceProposalListItem,
  ControllerProposalDetailResponse,
} from '../../api/index'
import { api } from '../../api/client'
import { APPROVAL_PERMISSIONS } from '../../config/permissions'
import { hasPermission } from '../../directives/permission'
import { signSafeTxWithMetaMask } from '../../utils/metamask'
import { ApprovalTypeI18nKeyMap, ApprovalTypeList } from '../../enums/approval/approvalTypeEnum'
import { getApprovalStatusI18nKey } from '../../enums/approval'
import { getApprovalStatusVariant } from '../../utils/tagVariant'

const reviewLoading = ref(false)
const { t } = useI18n()

// 获取当前用户名
const currentUserName = computed(() => {
  const email = sessionStorage.getItem('auth:email') || ''
  return email.split('@')[0] || '-'
})

const ITEMS_PER_PAGE = 10

type TabKey = 'pending' | 'in_progress' | 'finished'
const currentTab = ref<TabKey>('pending')

const approvalNoFilter = ref('')
const typeFilter = ref<ApprovalType | 'all'>('all')
const startDate = ref('')
const endDate = ref('')
const myInitiatedOnly = ref(false)

const currentPage = ref(1)
const loading = ref(false)
const total = ref(0)
const records = ref<ApprovalRecord[]>([])

// 各 tab 的总数
const tabCounts = ref({ pending: 0, in_progress: 0, finished: 0 })

// 映射 API 状态到本地状态
function mapStatus(status?: string): ApprovalStatus {
  if (status === 'APPROVED') return 'approved'
  if (status === 'REJECTED') return 'rejected'
  return 'pending'
}

// 映射业务类型
function mapBusinessType(type?: string): ApprovalType {
  switch (type) {
    case 'TOKEN_ADD': return 'token_add'
    case 'TOKEN_MINT': return 'token_mint'
    case 'TOKEN_BURN': return 'token_burn'
    case 'ASSET_USER_DISTRIBUTION': return 'asset_user_distribution'
    default: return 'token_add'
  }
}

// 映射 tab 到 API 参数
function mapTabToApi(tab: TabKey): string {
  switch (tab) {
    case 'pending': return 'pending'
    case 'in_progress': return 'in_progress'
    case 'finished': return 'completed'
  }
}

// 加载审核记录列表
async function loadProposals() {
  loading.value = true
  try {
    const response = await api.proposals.proposalsList({
      tab: mapTabToApi(currentTab.value),
      mine: myInitiatedOnly.value,
      proposalNo: approvalNoFilter.value || undefined,
      businessType: typeFilter.value !== 'all' ? typeFilter.value.toUpperCase() : undefined,
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined,
      page: currentPage.value,
      pageSize: ITEMS_PER_PAGE,
    })
    const data = response.data
    total.value = data?.total || 0
    // 更新当前 tab 的数量
    updateCurrentTabCount(data?.total || 0)
    records.value = (data?.list || []).map((item: ServiceProposalListItem) => ({
      ...item,
      id: String(item.id),
      approvalNo: item.proposalNo || '',
      applyTime: item.createdAt || '',
      type: mapBusinessType(item.businessType),
      typeText: typeLabel(item.businessType),
      applicant: item.initiatorName || '',
      approvers: [],
      currentUserStatus: 'pending' as CurrentUserStatus,
      detail: { tokenName: '', symbol: '', tokenType: 'functional' as const },
    })) as ApprovalRecord[]

    console.log("records.value-->", records.value);

  } catch (error: any) {
    console.error('Failed to load proposals:', error)
    toast({ message: error?.message || '加載審核記錄失敗', type: 'error' })
  } finally {
    loading.value = false
  }
}

// 更新当前 tab 的数量
function updateCurrentTabCount(count: number) {
  if (currentTab.value === 'pending') {
    tabCounts.value.pending = count
  } else if (currentTab.value === 'in_progress') {
    tabCounts.value.in_progress = count
  } else {
    tabCounts.value.finished = count
  }
}

// 加载审核详情
async function loadProposalDetail(id: number): Promise<ApprovalRecord | null> {
  try {
    const response = await api.proposals.proposalsDetail(id)
    const data = response.data as ControllerProposalDetailResponse
    if (!data) return null

    let detail = {} as ApprovalRecord['detail']
    try {
      detail = (data.taskPayload ? JSON.parse(data.taskPayload) : {}) as ApprovalRecord['detail']
    } catch {
      detail = {} as ApprovalRecord['detail']
    }

    const derivedCurrentUserStatus: CurrentUserStatus =
      currentTab.value === 'pending' ? 'pending' : 'not_involved'

    return {
      id: String(data.id),
      approvalNo: data.proposalNo || '',
      applyTime: data.createdAt || '',
      type: mapBusinessType(data.businessType),
      typeText: typeLabel(data.businessType),
      applicant: data.initiatorName || '',
      status: mapStatus(data.status),
      statusText: t(getApprovalStatusI18nKey(data.status)),
      reviewRecords: data.reviewRecords,
      approvers: (data.reviewRecords || []).map((r: any) => ({
        id: String(r.id),
        name: r.userName || '',
        email: '',
        status: mapStatus(r.status) as any,
        time: r.createdAt || '',
        reason: '',
        signature: r.signature || '',
      })),
      currentUserStatus: derivedCurrentUserStatus,
      threshold: 3,
      totalApprovers: data.reviewRecords?.length || 0,
      multisigAddress: data.multisig_address || '',
      approveUnsignedTx: data.approve_unsigned_tx,
      rejectUnsignedTx: data.reject_unsigned_tx,
      detail,
    }
  } catch (error: any) {
    console.error('Failed to load proposal detail:', error)
    toast({ message: error?.message || '加載審核詳情失敗', type: 'error' })
    return null
  }
}

onMounted(() => {
  loadProposals()
})

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / ITEMS_PER_PAGE)))

watch(
  [currentTab, approvalNoFilter, typeFilter, startDate, endDate, myInitiatedOnly],
  () => {
    currentPage.value = 1
    loadProposals()
  },
  { deep: true },
)

watch(totalPages, (tp) => {
  if (currentPage.value > tp) currentPage.value = tp
})

watch(currentPage, () => {
  loadProposals()
})

function resetFilters() {
  approvalNoFilter.value = ''
  typeFilter.value = 'all'
  startDate.value = ''
  endDate.value = ''
  myInitiatedOnly.value = false
  currentPage.value = 1
  loadProposals()
}

function typeLabel(type?: string) {
  const key = (type || '').toUpperCase()
  const i18nKey = ApprovalTypeI18nKeyMap[key as keyof typeof ApprovalTypeI18nKeyMap]
  return i18nKey ? t(i18nKey) : (type || '-')
}

const drawerOpen = ref(false)
const selectedRecord = ref<ApprovalRecord | null>(null)
const detailLoading = ref(false)

async function viewRecord(r: ApprovalRecord) {
  detailLoading.value = true
  try {
    const detail = await loadProposalDetail(Number(r.id))
    selectedRecord.value = detail ?? r
    drawerOpen.value = true
  } finally {
    detailLoading.value = false
  }
}

async function actApprove(record: ApprovalRecord) {
  if (reviewLoading.value) return

  if (!hasPermission(APPROVAL_PERMISSIONS.APPROVE)) {
    toast({ message: '您沒有審批的權限', type: 'warning' })
    return
  }

  // 检查是否有必要的数据
  if (!record.multisigAddress || !record.approveUnsignedTx) {
    toast({ message: '缺少簽名所需數據，請重新加載詳情', type: 'error' })
    return
  }

  reviewLoading.value = true
  try {
    // 1. 使用 MetaMask 签名（使用接口返回的 approve_unsigned_tx）
    const { signature } = await signSafeTxWithMetaMask(record.approveUnsignedTx, record.multisigAddress)

    // 2. 调用审核 API
    await api.proposals.reviewCreate({
      proposalNo: record.approvalNo,
      decision: 'yes',
      signature,
    })

    toast(t('approval.toast.approved'))
    drawerOpen.value = false
    // 刷新列表
    loadProposals()
  } catch (error: any) {
    console.error('Failed to approve:', error)
    let errorMessage = error?.message || '審核通過失敗'
    if (error.code === 4001) {
      errorMessage = t('error.userRejected')
    }
    toast({ message: errorMessage, type: 'error' })

  } finally {
    reviewLoading.value = false
  }
}

const rejectOpen = ref(false)
const rejectReason = ref('')
const rejectTarget = ref<ApprovalRecord | null>(null)

function openReject(record: ApprovalRecord) {
  if (record.currentUserStatus !== 'pending') {
    toast({ message: String(t('approval.toast.alreadyHandled')), type: 'warning' })
    return
  }
  rejectTarget.value = record
  rejectReason.value = ''
  rejectOpen.value = true
}

async function confirmReject() {
  const record = rejectTarget.value
  if (!record) return

  if (reviewLoading.value) return

  if (!hasPermission(APPROVAL_PERMISSIONS.APPROVE)) {
    toast({ message: '您沒有審批的權限', type: 'warning' })
    return
  }

  // 检查是否有必要的数据
  if (!record.multisigAddress || !record.rejectUnsignedTx) {
    toast({ message: '缺少簽名所需數據，請重新加載詳情', type: 'error' })
    return
  }

  reviewLoading.value = true
  try {
    // 1. 使用 MetaMask 签名（使用接口返回的 reject_unsigned_tx）
    const { signature } = await signSafeTxWithMetaMask(record.rejectUnsignedTx, record.multisigAddress)

    // 2. 调用审核 API
    await api.proposals.reviewCreate({
      proposalNo: record.approvalNo,
      decision: 'no',
      signature,
    })

    toast(String(t('approval.toast.rejected')))
    rejectOpen.value = false
    rejectTarget.value = null
    drawerOpen.value = false
    // 刷新列表
    loadProposals()
  } catch (error: any) {
    console.error('Failed to reject:', error)
    let errorMessage = error?.message || '審核拒絕失敗'
    if (error.code === 4001) {
      errorMessage = t('error.userRejected')
    }
    toast({ message: errorMessage, type: 'error' })
  } finally {
    reviewLoading.value = false
  }
}

const typeOptions = computed(() => {
  return [
    { label: String(t('approval.typeAll')), value: 'all' },
    ...ApprovalTypeList.map(item => ({ label: t(item.labelKey), value: item.value })),
  ]
})

const hasFilters = computed(() => {
  return (
    approvalNoFilter.value !== '' ||
    typeFilter.value !== 'all' ||
    startDate.value !== '' ||
    endDate.value !== '' ||
    myInitiatedOnly.value
  )
})

// 表格列配置
const columns = computed<TableColumn<ApprovalRecord>[]>(() => [
  {
    key: 'applyTime',
    label: t('approval.table.applyTime'),
    field: 'applyTime',
    width: 'w-56',
    formatter: (value) => formatDateTimeHK(value),
    className: 'font-medium text-slate-600',
  },
  {
    key: 'approvalNo',
    label: t('approval.taskId'),
    field: 'approvalNo',
    width: 'w-48',
    className: 'font-medium text-slate-900 font-mono',
  },
  {
    key: 'type',
    label: t('approval.table.type'),
    field: 'typeText',
    width: 'w-48',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'applicant',
    label: t('approval.table.applicant'),
    field: 'applicant',
    width: 'w-40',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'status',
    label: t('approval.table.status'),
    field: 'status',
    width: 'w-32',
    align: 'center',
  },
  {
    key: 'action',
    label: t('approval.table.action'),
    width: 'w-24',
    align: 'center',
  },
])
</script>

<template>
  <div class="space-y-6">
    <header class="h-16 bg-white px-8 flex items-center sticky top-0 z-40 border-b border-slate-200">
      <h2 class="text-lg font-bold text-slate-800">{{ $t('approval.title') }}</h2>
    </header>

    <div class="page-container">
      <Tabs v-model="currentTab"
            class="space-y-6">
        <AppTabsList>
          <AppTabsTrigger value="pending" class="relative">
            <Clock class="w-4 h-4 flex-shrink-0" />
            <span>{{ $t('approval.tabs.pending') }}</span>
            <span v-if="tabCounts.pending > 0"
                  class="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold">
              {{ tabCounts.pending }}
            </span>
          </AppTabsTrigger>
          <AppTabsTrigger value="in_progress">
            <RefreshCw class="w-4 h-4 flex-shrink-0" />
            <span>{{ $t('approval.tabs.inProgress') }}</span>
          </AppTabsTrigger>
          <AppTabsTrigger value="finished">
            <Archive class="w-4 h-4 flex-shrink-0" />
            <span>{{ $t('approval.tabs.finished') }}</span>
          </AppTabsTrigger>
        </AppTabsList>

        <!-- 统一的搜索栏和表格 -->
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="list-title-bar flex items-center gap-4">
            <h3 class="list-title">{{ $t('approval.recordTitle') }}</h3>

            <div class="flex items-center gap-2 flex-wrap ml-auto">
              <div class="flex items-center gap-2">
                <input id="my-initiated"
                       v-model="myInitiatedOnly"
                       type="checkbox"
                       class="h-4 w-4 rounded border-slate-300 text-[var(--primary)] focus:ring-[var(--primary)]" />
                <label for="my-initiated"
                       class="cursor-pointer text-sm text-slate-700">{{ $t('approval.myInitiated') }}</label>
              </div>

              <div class="relative w-36">
                <Input v-model="approvalNoFilter"
                       :placeholder="$t('approval.taskId')"
                       class="w-36 bg-slate-50"
                       @keyup.enter="loadProposals" />
              </div>

              <CustomSelect v-model="typeFilter"
                            class="!w-36"
                            size="sm"
                            :options="typeOptions" />

              <DateRangePicker v-model:startDate="startDate"
                               v-model:endDate="endDate" />

              <Button variant="outline"
                      size="sm"
                      class="h-9"
                      :disabled="!hasFilters"
                      @click="resetFilters">{{ $t('common.reset') }}</Button>
            </div>
          </div>


          <DataTable :data="records"
                     :columns="columns"
                     :loading="loading"
                     :empty-text="t('approval.empty')"
                     row-height="h-16">
            <!-- 状态列 - 带样式的状态标签 -->
            <template #cell-status="{ row }">
              <Tag :variant="getApprovalStatusVariant(row.status)">
                {{ t(getApprovalStatusI18nKey(row.status)) }}
              </Tag>
            </template>

            <!-- 操作列 -->
            <template #cell-action="{ row }">
              <Button v-perms="APPROVAL_PERMISSIONS.VIEW"
                      variant="text"
                      :disabled="detailLoading"
                      @click="viewRecord(row)">
                {{ $t('common.view') }}
              </Button>
            </template>
          </DataTable>

          <Pagination v-if="totalPages > 1"
                      v-model:page="currentPage"
                      :total="total"
                      :page-size="ITEMS_PER_PAGE" />
        </div>
      </Tabs>
    </div>

    <ApprovalDetailDrawer v-model:open="drawerOpen"
                          :record="selectedRecord"
                          @approve="actApprove"
                          @reject="openReject" />

    <Modal v-model:open="rejectOpen"
           :title="$t('approval.reject.title')">
      <div class="space-y-4">
        <div class="text-sm text-slate-600">{{ $t('approval.reject.hint', { user: currentUserName }) }}</div>
        <textarea v-model="rejectReason"
                  class="w-full min-h-[104px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)]"
                  :placeholder="$t('approval.reject.placeholder')" />
        <div class="flex items-center justify-end gap-2">
          <Button variant="outline"
                  :disabled="reviewLoading"
                  @click="rejectOpen = false">{{ $t('common.cancel') }}</Button>
          <Button class="bg-red-600 hover:bg-red-700"
                  :disabled="reviewLoading"
                  @click="confirmReject">{{
                    $t('approval.reject.confirm') }}</Button>
        </div>
      </div>
    </Modal>
  </div>
</template>

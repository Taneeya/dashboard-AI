<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import Button from '../../components/ui/Button.vue'
import Input from '../../components/ui/Input.vue'
import DataTable from '../../components/ui/DataTable.vue'
import type { TableColumn } from '../../components/ui/DataTable.vue'
import Pagination from '../../components/ui/Pagination.vue'
import type { OperationHistory, Permission, OperationType } from '../../types/account'
import { formatDateTimeHK } from '../../lib/utils'
import { toast } from '../../composables/useToast'
import { useI18n } from 'vue-i18n'
import { api } from '../../api/client'
import type { ModelAuditLog } from '../../api/index'
import { ACCOUNT_PERMISSIONS } from '../../config/permissions'
import { hasPermission } from '../../directives/permission'
import DateRangePicker from '../../components/ui/DateRangePicker.vue'

const rows = ref<OperationHistory[]>([])
const { t } = useI18n()
const loading = ref(false)
const exportLoading = ref(false)
const total = ref(0)

// filters
const searchQuery = ref('')
const startDate = ref('')
const endDate = ref('')

// pagination
const currentPage = ref(1)
const perPage = 10

// 表格列配置
const columns: TableColumn<OperationHistory>[] = [
  {
    key: 'email',
    label: t('account.history.table.email'),
    field: 'targetId',
    className: 'font-medium text-slate-900',
  },
  {
    key: 'name',
    label: t('account.history.table.name'),
    field: 'targetName',
    className: 'text-slate-700',
  },
  {
    key: 'operationType',
    label: t('account.history.table.operationType'),
    field: 'operationTypeText',
    className: 'text-slate-700',
  },
  {
    key: 'operator',
    label: t('account.history.table.operator'),
    field: 'operator',
    className: 'text-slate-700',
  },
  {
    key: 'operationTime',
    label: t('account.history.table.operationTime'),
    field: 'operationTime',
    formatter: (value) => formatDateTimeHK(value),
    className: 'text-slate-700',
  },
]

// 映射后端数据到前端格式
function mapAuditLogToHistory(log: ModelAuditLog): OperationHistory {
  // 权限列直接使用 module 字段
  const module = log.module || '-'

  // 操作类型列直接使用 action 字段
  const action = log.action || '-'

  // 为了兼容类型定义，设置默认值
  let operationType: OperationType = 'edit'
  let permission: Permission = 'token'

  let targetId = log.targetId || ''
  let targetName = log.targetName || '-'

  return {
    id: String(log.id || ''),
    targetId,
    targetName,
    permission, // 占位，实际显示 permissionText
    permissionText: module, // 权限列显示 module
    operationType, // 占位，实际显示 operationTypeText
    operationTypeText: action, // 操作类型列显示 action
    operator: log.operatorName || '',
    operationTime: log.createdAt || '',
  }
}

// 获取操作日志列表
async function fetchAuditLogs() {
  loading.value = true
  try {
    const response = await api.users.auditLogsList({
      keyword: searchQuery.value || undefined,
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined,
      page: currentPage.value,
      pageSize: perPage,
    })

    if (response.data) {
      rows.value = (response.data.list || []).map(mapAuditLogToHistory)
      total.value = response.data.total || 0
    }
  } catch (error: any) {
    console.error('Failed to fetch audit logs:', error)
    toast({ message: error?.message || '获取操作日志失败', type: 'error' })
  } finally {
    loading.value = false
  }
}

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / perPage)))

const hasFilters = computed(() => searchQuery.value !== '' || startDate.value !== '' || endDate.value !== '')

// 监听页码变化，自动加载数据
watch(currentPage, () => {
  fetchAuditLogs()
})

function resetFilters() {
  searchQuery.value = ''
  startDate.value = ''
  endDate.value = ''
  currentPage.value = 1
  fetchAuditLogs()
}

function handleSearch() {
  currentPage.value = 1
  fetchAuditLogs()
}

// 初始化加载数据
onMounted(() => {
  fetchAuditLogs()
})

async function exportCsv() {
  if (!hasPermission(ACCOUNT_PERMISSIONS.LIST)) {
    toast({ message: '您沒有導出操作日誌的權限', type: 'warning' })
    return
  }

  try {
    exportLoading.value = true

    // 调用导出接口
    const response = await api.users.auditLogsExportList({
      // action: 'CREATE_USER', // 默认导出创建用户操作类型
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined,
    })

    // 添加 UTF-8 BOM 以解决中文乱码问题
    const bom = '\uFEFF'
    const blob = new Blob([bom + response.data], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    // 生成文件名
    const date = new Date()
    const yyyy = date.getFullYear()
    const mm = String(date.getMonth() + 1).padStart(2, '0')
    const dd = String(date.getDate()).padStart(2, '0')
    const prefix = String(t('account.history.fileNamePrefix'))
    const fileName = `${prefix}_${yyyy}-${mm}-${dd}.csv`

    // 触发下载
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)

    toast(String(t('account.history.toastExported')))
  } catch (error: any) {
    console.error('Failed to export audit logs:', error)
    toast({ message: error?.message || '導出操作日誌失敗', type: 'error' })
  } finally {
    exportLoading.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <header class="h-16 bg-white px-8 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200">
      <div class="flex items-center gap-2">
        <h2 class="text-lg font-bold text-slate-800">{{ $t('account.history.title') }}</h2>
      </div>

      <div class="flex items-center gap-3">
        <Button v-perms="ACCOUNT_PERMISSIONS.LIST"
                :loading="exportLoading"
                @click="exportCsv">
          {{ $t('account.history.export') }}
        </Button>
      </div>
    </header>

    <div class="px-8">
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="list-title-bar flex items-center gap-4">
          <h3 class="list-title">{{ $t('account.operationLog') }}</h3>

          <div class="flex items-center gap-2 flex-wrap ml-auto">
            <div class="relative w-44">
              <Input v-model="searchQuery"
                     :placeholder="$t('account.history.searchName')"
                     class="w-44 bg-slate-50"
                     @keyup.enter="handleSearch" />
            </div>

            <Button variant="outline"
                    size="sm"
                    class="h-9"
                    @click="handleSearch">查询</Button>

            <DateRangePicker v-model:startDate="startDate"
                             v-model:endDate="endDate" />

            <Button variant="outline"
                    size="sm"
                    :disabled="!hasFilters"
                    class="h-9"
                    @click="resetFilters">
              {{ $t('common.reset') }}
            </Button>
          </div>
        </div>

        <DataTable :data="rows"
                   :columns="columns"
                   :loading="loading"
                   :empty-text="$t('account.history.empty')"
                   row-key="id" />

        <Pagination v-if="totalPages > 1"
                    v-model:page="currentPage"
                    :page-size="perPage"
                    :total="total" />
      </div>
    </div>
  </div>
</template>

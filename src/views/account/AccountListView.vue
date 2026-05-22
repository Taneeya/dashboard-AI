<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Button from '../../components/ui/Button.vue'
import Input from '../../components/ui/Input.vue'
import CustomSelect from '../../components/ui/CustomSelect.vue'
import AddAccountModal from '../../components/account/AddAccountModal.vue'
import AccountDetailDrawer from '../../components/account/AccountDetailDrawer.vue'
import DateRangePicker from '../../components/ui/DateRangePicker.vue'
import DataTable from '../../components/ui/DataTable.vue'
import type { TableColumn } from '../../components/ui/DataTable.vue'
import Pagination from '../../components/ui/Pagination.vue'
import { formatDateHK } from '../../lib/utils'
import { api } from '../../api/client'
import type { ControllerManagedUserListItem } from '../../api/index'
import { toast } from '../../composables/useToast'
import { USER_PERMISSIONS } from '../../config/permissions'
import { hasPermission } from '../../directives/permission'
import { UserStatusEnum, UserStatusI18nKeyMap, UserStatusList } from '../../enums/account/userStatusEnum'
import {
  UserRoleEnum,
  UserRoleColorMap,
  UserRoleList,
  getPrimaryRoleFromNames
} from '../../enums/account/userRoleEnum'

const { t } = useI18n()

const accounts = ref<ControllerManagedUserListItem[]>([])
const addOpen = ref(false)
const drawerOpen = ref(false)
const selected = ref<ControllerManagedUserListItem>()
const loading = ref(false)
const total = ref(0)

// pagination
const currentPage = ref(1)
const perPage = 10

// 表格列配置
const columns = computed<TableColumn<ControllerManagedUserListItem>[]>(() => [
  {
    key: 'account',
    label: t('account.account'),
  },
  {
    key: 'permission',
    label: t('account.permission'),
    formatter: (_, row) => getRolesText(row.permissions),
    className: 'font-medium text-slate-600',
  },
  {
    key: 'createdAt',
    label: t('account.createdAt'),
    field: 'createdAt',
    formatter: (value) => formatDateHK(value),
    className: 'text-slate-600',
  },
  {
    key: 'status',
    label: t('account.status'),
    align: 'center',
  },
  {
    key: 'detail',
    label: t('common.detail'),
    align: 'right',
  },
])

// filters
const searchQuery = ref('')
const roleFilter = ref<UserRoleEnum | 'all'>('all')
const statusFilter = ref<UserStatusEnum | 'all'>('all')
const timeStart = ref('')
const timeEnd = ref('')

// 日期范围约束（暂未使用，保留以备后续需要）
// const startDateMax = computed(() => timeEnd.value || undefined)
// const endDateMin = computed(() => {
//   const today = new Date().toISOString().split('T')[0]!
//   return timeStart.value && timeStart.value > today ? timeStart.value : today
// })


// 获取用户列表
async function fetchUsers() {
  loading.value = true
  try {
    const response = await api.users.usersList({
      keyword: searchQuery.value || undefined,
      status: statusFilter.value !== 'all' ? statusFilter.value : undefined,
      roleCode: roleFilter.value !== 'all' ? roleFilter.value : undefined,
      startDate: timeStart.value || undefined,
      endDate: timeEnd.value || undefined,
      page: currentPage.value,
      pageSize: perPage,
    })

    if (response.data) {
      accounts.value = response.data.list || []
      total.value = response.data.total || 0
    }
  } catch (error: any) {
    console.error('Failed to fetch users:', error)
    toast({ message: error?.message || '获取用户列表失败', type: 'error' })
  } finally {
    loading.value = false
  }
}

const hasFilters = computed(() => {
  return (
    searchQuery.value !== '' ||
    roleFilter.value !== 'all' ||
    statusFilter.value !== 'all' ||
    timeStart.value !== '' ||
    timeEnd.value !== ''
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / perPage)))

// 角色筛选选项
const roleFilterOptions = computed(() => [
  { label: String(t('account.permission')), value: 'all' },
  ...UserRoleList.map(item => ({
    label: String(t(item.labelKey)),
    value: item.value
  })),
])

// 状态筛选选项
const statusFilterOptions = computed(() => [
  { label: String(t('account.status')), value: 'all' },
  ...UserStatusList.map(item => ({
    label: String(t(item.labelKey)),
    value: item.value
  })),
])

function resetFilters() {
  searchQuery.value = ''
  roleFilter.value = 'all'
  statusFilter.value = 'all'
  timeStart.value = ''
  timeEnd.value = ''
  currentPage.value = 1
  fetchUsers()
}

async function openDetail(acc: ControllerManagedUserListItem) {
  selected.value = acc
  drawerOpen.value = true
}

async function addAccount(data: { email: string; name: string; walletAddress: string; role: UserRoleEnum }) {
  if (!hasPermission(USER_PERMISSIONS.CREATE)) {
    toast({ message: '您沒有新增賬號的權限', type: 'warning' })
    return
  }

  try {
    await api.users.usersCreate({
      email: data.email,
      fullName: data.name,
      walletAddress: data.walletAddress,
      roleCodes: [data.role as 'TOKEN_MANAGER' | 'ASSET_MANAGER'],
    })

    toast('账号创建成功')
    addOpen.value = false
    fetchUsers()
  } catch (error: any) {
    console.error('Failed to create user:', error)
    toast({ message: error?.message || '创建账号失败', type: 'error' })
  }
}

async function updateAccount() {
  fetchUsers()
}

async function deleteAccount(accountId: string) {
  if (!hasPermission(USER_PERMISSIONS.MANAGE)) {
    toast({ message: '您沒有刪除賬號的權限', type: 'warning' })
    return
  }

  try {
    const userId = Number(accountId)
    await api.users.usersDelete(userId)

    toast('賬號已刪除')
    fetchUsers()
  } catch (error: any) {
    console.error('Failed to delete user:', error)
    toast({ message: error?.message || '刪除賬號失敗', type: 'error' })
  }
}

// 根据角色显示名列表反查主要角色 code
function getPrimaryRole(names?: string[]): UserRoleEnum {
  return getPrimaryRoleFromNames(names || [])
}

function getRolesText(names?: string[]): string {
  return (names || []).join(', ')
}

function getStatusText(status?: UserStatusEnum): string {
  return t(UserStatusI18nKeyMap[status || UserStatusEnum.ACTIVE])
}

// 监听页码变化，自动加载数据
watch(currentPage, () => {
  fetchUsers()
})

// 初始化加载数据
onMounted(() => {
  fetchUsers()
})

function handleSearch() {
  currentPage.value = 1
  fetchUsers()
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- 页面Header -->
    <div class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0">
      <h2 class="text-lg font-bold text-slate-900">{{ $t('nav.account') }}</h2>

      <div class="flex items-center gap-3">
        <RouterLink v-perms="USER_PERMISSIONS.MANAGE"
                    to="/account/history">
          <button type="button"
                  class="h-9 px-4 text-sm font-medium text-slate-600 bg-white hover:bg-slate-50 rounded-lg transition-all flex items-center gap-2 border border-slate-200 shadow-sm">
            {{ $t('account.operationLog') }}
          </button>
        </RouterLink>

        <button v-perms="USER_PERMISSIONS.CREATE"
                type="button"
                class="h-9 px-4 text-sm font-bold text-white bg-brand-gradient hover:opacity-90 rounded-lg shadow-md shadow-blue-500/30 transition-all flex items-center gap-2"
                @click="addOpen = true">
          {{ $t('account.addAccount') }}
        </button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="flex-1 overflow-auto p-6">
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="list-title-bar flex items-center gap-4">
          <h3 class="list-title">{{ $t('account.listTitle') }}</h3>

          <div class="flex items-center gap-2 flex-wrap ml-auto">
            <div class="relative w-40">
              <Input v-model="searchQuery"
                     :placeholder="$t('account.searchAccount')"
                     class="w-40 bg-slate-50"
                     @keyup.enter="handleSearch" />
            </div>

            <Button variant="outline"
                    size="sm"
                    class="h-9"
                    @click="handleSearch">查询</Button>

            <CustomSelect v-model="roleFilter"
                          class="!w-32"
                          size="sm"
                          :options="roleFilterOptions" />

            <DateRangePicker v-model:startDate="timeStart"
                             v-model:endDate="timeEnd" />

            <CustomSelect v-model="statusFilter"
                          class="!w-32"
                          size="sm"
                          :options="statusFilterOptions" />

            <Button variant="outline"
                    size="sm"
                    :disabled="!hasFilters"
                    class="h-9"
                    @click="resetFilters">{{ $t('common.reset') }}</Button>
          </div>
        </div>

        <DataTable :data="accounts"
                   :columns="columns"
                   :loading="loading"
                   loading-text="加载中..."
                   empty-text="暂无数据"
                   row-key="id">
          <!-- 账号列 -->
          <template #cell-account="{ row }">
            <div class="flex items-center gap-3">
              <div class="size-9 rounded-full flex items-center justify-center border border-slate-200"
                   :style="{ backgroundColor: UserRoleColorMap[getPrimaryRole(row.permissions)] }">
                <span class="text-white text-xs font-bold">U</span>
              </div>
              <div>
                <p class="text-sm font-semibold text-slate-900">{{ row.fullName }}</p>
                <p class="text-xs text-slate-500">{{ row.email }}</p>
              </div>
            </div>
          </template>

          <!-- 状态列 -->
          <template #cell-status="{ row }">
            <div class="flex justify-center">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase"
                    :class="row.status === UserStatusEnum.ACTIVE ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'">
                <span class="size-1.5 rounded-full"
                      :class="row.status === UserStatusEnum.ACTIVE ? 'bg-green-500' : 'bg-slate-500'" />
                {{ getStatusText(row.status as UserStatusEnum) }}
              </span>
            </div>
          </template>

          <!-- 详情列 -->
          <template #cell-detail="{ row }">
            <button v-perms="USER_PERMISSIONS.MANAGE"
                    type="button"
                    class="text-sm font-medium text-[#1f2937] hover:text-[#2563eb] hover:bg-blue-50 active:bg-blue-100 h-8 px-3 rounded inline-flex items-center transition-colors"
                    @click="openDetail(row)">
              {{ $t('common.view') }}
            </button>
          </template>
        </DataTable>

        <Pagination v-if="totalPages > 1"
                    v-model:page="currentPage"
                    :page-size="perPage"
                    :total="total" />
      </div>
    </div>

    <AddAccountModal v-model:open="addOpen"
                     @submit="addAccount" />
    <AccountDetailDrawer v-model:open="drawerOpen"
                         :account="selected"
                         @update="updateAccount"
                         @delete="deleteAccount" />
  </div>
</template>

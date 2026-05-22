<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import type {  ControllerTokenListItem } from '../../api/index'
import { api } from '../../api/client'
import { formatDateHK } from '../../lib/utils'
import AddTokenModal from '../../components/token/AddTokenModal.vue'
import DataTable from '../../components/ui/DataTable.vue'
import type { TableColumn } from '../../components/ui/DataTable.vue'
import { formatNumber } from '../../lib/format'
import { toast } from '../../composables/useToast'
import { TOKEN_PERMISSIONS } from '../../config/permissions'

const { t } = useI18n()

const tokens = ref<ControllerTokenListItem[]>([])
const addOpen = ref(false)
const loading = ref(false)

// 列配置
const columns: TableColumn<ControllerTokenListItem>[] = [
  {
    key: 'name',
    label: t('token.table.name'),
    field: 'tokenName',
  },
  {
    key: 'symbol',
    label: 'Symbol',
    field: 'tokenSymbol',
    className: 'text-slate-600',
  },
  {
    key: 'type',
    label: t('token.table.type'),
    formatter: (_, row) => tokenTypeDisplay(row),
    className: 'text-slate-600',
  },
  {
    key: 'issued',
    label: t('token.table.issued'),
    field: 'totalSupply',
    formatter: (value) => formatNumber(value || 0),
    className: 'text-slate-600',
  },
  {
    key: 'createdAt',
    label: t('token.table.createdAt'),
    field: 'createdAt',
    formatter: (value) => formatDateHK(value),
    className: 'text-slate-600',
  },
  {
    key: 'actions',
    label: t('token.table.detail'),
  },
]

// 加载代币列表
async function loadTokens() {
  loading.value = true
  try {
    const response = await api.tokens.tokensList()
    tokens.value = response.data?.list || []
  } catch (error: any) {
    console.error('Failed to load tokens:', error)
    toast({ message: error?.message || '加載代幣列表失敗', type: 'error' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadTokens()
})

function tokenTypeDisplay(token: ControllerTokenListItem) {
  return token.tokenType === 'UTILITY' ? '功能型代幣' : '證券型代幣'
}

</script>

<template>
  <div class="space-y-6">
    <header class="h-16 bg-white px-8 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200">
      <h2 class="text-lg font-bold text-slate-800">{{ $t('nav.token') }}</h2>

      <button v-perms="TOKEN_PERMISSIONS.CREATE"
              type="button"
              class="h-9 px-4 text-sm font-bold text-white bg-brand-gradient hover:opacity-90 rounded-lg shadow-md shadow-blue-500/30 transition-all flex items-center gap-2"
              @click="addOpen = true">
        {{ $t('token.add') }}
      </button>
    </header>

    <div class="page-container">
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="list-title-bar">
          <h3 class="list-title">{{ $t('token.listTitle') }}</h3>
        </div>

        <!-- 数据表格 -->
        <DataTable :data="tokens"
                   :columns="columns"
                   :loading="loading"
                   row-key="id"
                   empty-text="暫無代幣">
          <!-- 自定义名称列：显示图标 + 名称 -->
          <template #cell-name="{ row }">
            <div class="flex items-center gap-3">
              <div
                   class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                {{ row.tokenSymbol?.charAt(0) || 'T' }}
              </div>
              <span class="font-medium text-slate-900">{{ row.tokenName }}</span>
            </div>
          </template>

          <!-- 自定义操作列 -->
          <template #cell-actions="{ row }">
            <RouterLink v-perms="TOKEN_PERMISSIONS.VIEW"
                        :to="`/token-list/${row.id}`"
                        class="text-sm font-medium text-[#1f2937] hover:text-[#2563eb] hover:bg-blue-50 active:bg-blue-100 h-8 leading-8 px-3 rounded inline-flex items-centers transition-colors">
              {{ $t('common.view') }}
            </RouterLink>
          </template>
        </DataTable>
      </div>
    </div>

    <AddTokenModal v-model:open="addOpen"
                   @void="loadTokens" />
  </div>
</template>

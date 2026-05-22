<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from '../../components/ui/Button.vue'
import CopyButton from '../../components/ui/CopyButton.vue'
import DataTable from '../../components/ui/DataTable.vue'
import type { TableColumn } from '../../components/ui/DataTable.vue'
import Pagination from '../../components/ui/Pagination.vue'
import type { ServiceMultisigWalletListItem } from '../../api/index'
import { api } from '../../api/client'
import MultisigWalletDetailDrawer from '../../components/multisig/MultisigWalletDetailDrawer.vue'
import { toast } from '../../composables/useToast'
import { MULTISIG_PERMISSIONS } from '../../config/permissions'
import { formatAddressShort } from '@/lib/format'

const { t } = useI18n()

const wallets = ref<ServiceMultisigWalletListItem[]>([])
const loading = ref(false)
const total = ref(0)

const mwDetailRef = ref<InstanceType<typeof MultisigWalletDetailDrawer>>()

const currentPage = ref(1)
const perPage = 10

// 加载多签钱包列表
async function loadWallets() {
  loading.value = true
  try {
    const response = await api.multisigWallets.multisigWalletsList({
      page: currentPage.value,
      pageSize: perPage,
    })
    const data = response.data
    total.value = data?.total || 0
    wallets.value = data?.list || []
  } catch (error: any) {
    console.error('Failed to load wallets:', error)
    toast({ message: error?.message || '加載多簽錢包列表失敗', type: 'error' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadWallets()
})

async function openDetail(wallet: ServiceMultisigWalletListItem) {
  mwDetailRef.value?.open(wallet)
}

// 表格列配置
const columns = computed<TableColumn<ServiceMultisigWalletListItem>[]>(() => [
  {
    key: 'walletName',
    label: t('multisig.table.walletName'),
    field: 'walletName',
    className: 'font-semibold text-slate-900',
  },
  {
    key: 'walletAddress',
    label: t('multisig.table.walletAddress'),
    field: 'walletAddress',
  },
  {
    key: 'network',
    label: t('multisig.table.network'),
    field: 'network',
    className: 'text-slate-700',
  },
  {
    key: 'threshold',
    label: t('multisig.table.threshold'),
    className: 'text-slate-700',
  },
  {
    key: 'controlledContractCount',
    label: t('multisig.table.controlledContracts'),
    field: 'controlledContractCount',
    className: 'text-slate-700',
  },
  {
    key: 'detail',
    label: t('multisig.table.detail'),
    align: 'center',
  },
])
</script>

<template>
  <div class="space-y-6">
    <header class="h-16 bg-white px-8 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200">
      <div class="flex items-center gap-2">
        <h2 class="text-lg font-bold text-slate-800">{{ $t('nav.multisig') }}</h2>
      </div>
    </header>

    <div class="px-8">
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="list-title-bar">
          <h3 class="list-title">{{ $t('multisig.listTitle') }}</h3>
        </div>


        <DataTable :data="wallets"
                   :columns="columns"
                   :loading="loading"
                   row-height="h-16">
          <!-- 钱包地址列 - 带复制按钮 -->
          <template #cell-walletAddress="{ row }">
            <div class="flex items-center gap-2">
              <span class="text-sm text-slate-600 font-mono">
                {{ formatAddressShort(row.walletAddress || '') }}
              </span>
              <CopyButton :text="row.walletAddress || ''" />
            </div>
          </template>

          <!-- 阈值列 -->
          <template #cell-threshold="{ row }">
            <span class="text-sm text-slate-700">
              {{ row.thresholdM || 0 }}/{{ row.thresholdN || 0 }}
            </span>
          </template>

          <!-- 详情操作列 -->
          <template #cell-detail="{ row }">
            <Button v-perms="MULTISIG_PERMISSIONS.VIEW"
                    variant="text"
                    @click="openDetail(row)">
              {{ $t('common.view') }}
            </Button>
          </template>
        </DataTable>


        <Pagination v-model:page="currentPage"
                    :page-size="perPage"
                    :total="total"
                    @change="loadWallets" />
      </div>
    </div>

    <MultisigWalletDetailDrawer ref="mwDetailRef" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Drawer from '../ui/HKDrawer.vue'
import CopyButton from '../ui/CopyButton.vue'
import { formatDateHK } from '../../lib/utils'
import type { ServiceMultisigWalletDetail, ServiceMultisigWalletListItem } from '../../api/index'
import { api } from '../../api/client'
import { toast } from '@/composables/useToast'
import { formatAddressShort } from '@/lib/format'

const showDrawer = ref(false)
const wallet = ref<ServiceMultisigWalletDetail>()
const detailLoading = ref(false)
const { t } = useI18n()

// 计算阈值显示文本
const thresholdText = computed(() => {
  if (!wallet.value?.basicInfo) return ''
  const { thresholdM = 0, thresholdN = 0 } = wallet.value.basicInfo
  return `${thresholdM}/${thresholdN}`
})

const open = async (info: ServiceMultisigWalletListItem) => {
  if (!info.id) return
  detailLoading.value = true
  showDrawer.value = true
  await loadWalletDetail(info.id)
  detailLoading.value = false
}

// 加载多签钱包详情
async function loadWalletDetail(id: number) {
  try {
    const response = await api.multisigWallets.multisigWalletsDetail(id)
    wallet.value = response.data
  } catch (error: any) {
    console.error('Failed to load wallet detail:', error)
    toast({ message: error?.message || '加載多簽錢包詳情失敗', type: 'error' })
  }
}

defineExpose({ open })
</script>

<template>
  <Drawer v-model="showDrawer"
          :loading="detailLoading"
          :title="t('multisig.detail.title')">
    <div v-if="wallet?.basicInfo">
      <div class="flex-1 overflow-y-auto px-5 pb-5 space-y-3 pt-4">
        <!-- 基本信息 -->
        <div class="rounded-lg border border-slate-200 p-5 space-y-4">
          <div class="text-sm font-semibold text-slate-900">{{ t('multisig.detail.basicInfo') }}</div>

          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('multisig.detail.walletName') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ wallet.basicInfo?.walletName }}</span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('multisig.detail.walletAddress') }}</span>
              <div class="flex items-center gap-1">
                <span class="text-sm font-medium text-slate-900 font-mono">
                  {{ formatAddressShort(wallet.basicInfo?.walletAddress) }}
                </span>
                <CopyButton :text="wallet.basicInfo?.walletAddress || ''" />
              </div>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('multisig.detail.network') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ wallet.basicInfo.network }}</span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('multisig.detail.threshold') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ thresholdText }}</span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('multisig.detail.createdAt') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ formatDateHK(wallet.basicInfo.createdAt || '')
                }}</span>
            </div>
          </div>
        </div>

        <!-- 成员列表 -->
        <div v-if="wallet.members?.length"
             class="rounded-lg border border-slate-200 p-5 space-y-4">
          <div class="text-sm font-semibold text-slate-900">{{ t('multisig.detail.members') }}</div>

          <div class="space-y-3">
            <div v-for="member in wallet.members"
                 :key="member.id"
                 class="flex items-start gap-3 py-3 border-b border-slate-100 last:border-0 last:pb-0">
              <div
                   class="size-9 rounded-full flex items-center justify-center border border-slate-200 bg-slate-100 flex-shrink-0">
                <span class="text-slate-600 text-xs font-bold">U</span>
              </div>

              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-sm font-medium text-slate-900">{{ member.memberName }}</span>
                  <span class="text-xs text-slate-500">{{ member.email }}</span>
                </div>

                <div class="flex items-center gap-3 text-xs text-slate-600">
                  <div class="flex items-center gap-1">
                    <span class="font-mono">
                      {{ formatAddressShort(member.walletAddress) }}
                    </span>
                    <CopyButton :text="member.walletAddress || ''"
                                size="sm" />
                  </div>
                  <span class="text-slate-300">|</span>
                  <span>{{ member.joinedAt }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 受控合约 -->
        <div v-if="wallet.controlledContracts?.length"
             class="rounded-lg border border-slate-200 p-5 space-y-4">
          <div class="text-sm font-semibold text-slate-900">{{ t('multisig.detail.controlledContracts') }}</div>

          <div class="space-y-3">
            <div v-for="contract in wallet.controlledContracts"
                 :key="contract.id"
                 class="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 last:pb-0">
              <span class="text-sm font-medium text-slate-900">{{ contract.contractName }}</span>
              <div class="flex items-center gap-1">
                <span class="text-sm text-slate-600 font-mono">
                  {{ formatAddressShort(contract.contractAddress) }}
                </span>
                <CopyButton :text="contract.contractAddress || ''" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Drawer>
</template>

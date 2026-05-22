<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Drawer from '../ui/HKDrawer.vue'
import Modal from '../ui/Modal.vue'
import Button from '../ui/Button.vue'
import { formatDateHK } from '../../lib/utils'
import { api } from '../../api/client'
import type { ControllerManagedUserListItem, ControllerUserDetailResponse } from '../../api/index'
import { toast } from '../../composables/useToast'
import { UserStatusEnum, UserStatusI18nKeyMap } from '../../enums/account/userStatusEnum'
import { UserRoleEnum, UserRoleI18nKeyMap, AssignableRoleList, getPrimaryRoleFromNames } from '../../enums/account/userRoleEnum'
import { hasPermission } from '../../directives/permission'
import { USER_PERMISSIONS } from '../../config/permissions'
import CopyButton from '../ui/CopyButton.vue'

const { t } = useI18n()

const props = defineProps<{
  account?: ControllerManagedUserListItem
}>()

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  (e: 'update'): void
  (e: 'delete', accountId: string): void
}>()


const loading = ref(false)
const detailData = ref<ControllerUserDetailResponse>()

const status = ref<UserStatusEnum>(UserStatusEnum.ACTIVE)
const role = ref<UserRoleEnum>(UserRoleEnum.TOKEN_MANAGER)
const confirmDeleteOpen = ref(false)
const confirmStatusOpen = ref(false)
const confirmPermOpen = ref(false)
const pendingStatus = ref<UserStatusEnum | null>(null)
const pendingRole = ref<UserRoleEnum | null>(null)

// 当打开抽屉时，获取用户详情
watch(
  () => ({ open: open.value, account: props.account }),
  async ({ open: isOpen, account: acc }) => {
    if (!isOpen || !acc) return

    status.value = (acc.status as UserStatusEnum) ?? UserStatusEnum.ACTIVE
    const primaryRole = getPrimaryRoleFromNames(acc.permissions || [])
    if (primaryRole !== UserRoleEnum.SUPER_ADMIN) {
      role.value = primaryRole
    }

    await fetchUserDetail()
  },
  { immediate: true },
)

// 获取用户详情
async function fetchUserDetail() {
  loading.value = true
  try {
    const response = await api.users.usersDetail(Number(props.account?.id))
    if (response.data) {
      detailData.value = response.data
    }
  } catch (error: any) {
    console.error('Failed to fetch user detail:', error)
    toast({ type: 'error', message: error?.message || '获取用户详情失败' })
  } finally {
    loading.value = false
  }
}

function close() {
  open.value = false
}

function requestStatusChange(next: UserStatusEnum) {
  if (next === status.value) return
  pendingStatus.value = next
  confirmStatusOpen.value = true
}

async function confirmStatusChange() {


  if (!hasPermission(USER_PERMISSIONS.MANAGE)) {
    toast({ message: '您沒有更新賬號的權限', type: 'warning' })
    return
  }

  try {

    const acc = props.account
    if (!acc || !pendingStatus.value) return
    await api.users.statusUpdate(Number(acc.id), { status: pendingStatus.value as 'ACTIVE' | 'DISABLED' })

    toast('账号更新成功')
    emit('update')
    pendingStatus.value = null
    confirmStatusOpen.value = false
  } catch (error: any) {
    console.error('Failed to update user:', error)
    toast({ message: error?.message || '更新账号失败', type: 'error' })
  } finally {
    fetchUserDetail()
  }
}

function requestRoleChange(next: UserRoleEnum) {
  if (next === role.value) return
  pendingRole.value = next
  confirmPermOpen.value = true
}

async function confirmRoleChange() {
  if (!hasPermission(USER_PERMISSIONS.MANAGE)) {
    toast({ message: '您沒有更新賬號的權限', type: 'warning' })
    return
  }
  try {
    const acc = props.account
    if (!acc || !pendingRole.value) return
    await api.users.rolesUpdate(Number(acc.id), {
      roleCodes: [role.value],
    })
    fetchUserDetail()
    emit('update')
    role.value = pendingRole.value
    pendingRole.value = null
    confirmPermOpen.value = false
  } catch (error: any) {
    toast({ message: error?.message || '更新账号失败', type: 'error' })
  }
}

function deleteAccount() {
  const acc = props.account
  if (!acc) return
  emit('delete', String(acc.id))
  confirmDeleteOpen.value = false
  close()
}

const currentRole = computed(() => {
  if (!detailData.value) return null
  return detailData.value.roles?.[0] || {}
})

const isAdmin = computed(() =>
  detailData.value?.roles?.some(r => r.roleCode === UserRoleEnum.SUPER_ADMIN) ?? false
)
</script>

<template>
  <Drawer v-model="open"
          :title="t('account.detail.title')">
    <div v-if="account">
      <div class="flex-1 overflow-y-auto px-5 pb-5 space-y-3 pt-4">
        <div class="rounded-lg border border-slate-200 p-5 space-y-4">
          <div class="flex items-center gap-2">
            <div class="text-sm font-semibold text-slate-900">{{ t('account.detail.accountInfo') }}</div>
          </div>

          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('account.detail.email') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ account.email }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('account.detail.name') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ account.fullName }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('account.permission') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ currentRole?.roleName || '-' }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-slate-500">{{ t('account.detail.walletAddress') }}</span>
              <div class="flex items-center gap-1">
                <span class="text-sm font-medium text-slate-900 font-mono">{{ detailData?.walletAddress?.slice(0, 6)
                }}...{{
                    detailData?.walletAddress?.slice(-4) }}</span>
                <CopyButton :text="detailData?.walletAddress || ''" />
              </div>
            </div>
            <div class="
                            flex
                            items-center
                            justify-between">
              <span class="text-sm text-slate-500">{{ t('account.createdAt') }}</span>
              <span class="text-sm font-medium text-slate-900">{{ formatDateHK(account.createdAt) }}</span>
            </div>
          </div>
        </div>

        <div v-if="!isAdmin"
             class="rounded-lg border border-slate-200 p-5 space-y-4">
          <div class="text-sm font-semibold text-slate-900">{{ t('account.detail.edit') }}</div>

          <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div>
              <div class="text-sm font-medium text-slate-900">{{ t('account.detail.accountStatus') }}</div>
              <div class="text-xs text-slate-500 mt-0.5">{{ t(UserStatusI18nKeyMap[status]) }}</div>
            </div>
            <div class="flex gap-2">
              <Button variant="outline"
                      size="sm"
                      :disabled="status === UserStatusEnum.ACTIVE"
                      @click="requestStatusChange(UserStatusEnum.ACTIVE)">{{ t('account.detail.enable') }}</Button>
              <Button variant="outline"
                      size="sm"
                      :disabled="status === UserStatusEnum.DISABLED"
                      class="border-slate-300"
                      @click="requestStatusChange(UserStatusEnum.DISABLED)">{{ t('account.detail.disable') }}</Button>
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-sm font-medium text-slate-700">{{ t('account.detail.permissionSetting') }}</div>
            <div class="flex gap-3">
              <button v-for="item in AssignableRoleList"
                      :key="item.value"
                      type="button"
                      class="flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all"
                      :class="role === item.value ? 'border-slate-900 bg-white' : 'border-slate-200 bg-white hover:border-slate-300'"
                      @click="requestRoleChange(item.value)">
                <span class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                      :class="role === item.value ? 'border-slate-900' : 'border-slate-300'">
                  <span v-if="role === item.value"
                        class="w-2.5 h-2.5 rounded-full bg-slate-900" />
                </span>
                <span class="text-sm font-medium text-slate-700">{{ t(item.labelKey) }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!isAdmin && status === UserStatusEnum.DISABLED"
           class="flex-shrink-0 px-5 py-4 border-t border-slate-200">
        <Button variant="outline"
                class="w-full border-red-500 text-red-600 hover:bg-red-50"
                @click="confirmDeleteOpen = true">{{ t('account.detail.deleteAccount') }}</Button>
      </div>
    </div>
  </Drawer>

  <Modal :open="confirmDeleteOpen"
         :title="t('account.detail.confirmDelete')"
         @update:open="(v) => (confirmDeleteOpen = v)">
    <div class="space-y-4">
      <p class="text-sm text-slate-600">
        {{ t('account.detail.confirmDeleteMsg', { name: account?.fullName, email: account?.email }) }}
      </p>
      <div class="flex justify-end gap-3">
        <Button variant="outline"
                @click="confirmDeleteOpen = false">{{ t('common.cancel') }}</Button>
        <Button variant="destructive"
                @click="deleteAccount">{{ t('account.detail.confirmDelete') }}</Button>
      </div>
    </div>
  </Modal>

  <Modal :open="confirmStatusOpen"
         :title="t('account.detail.confirmStatusChange')"
         @update:open="(v) => (confirmStatusOpen = v)">
    <div class="space-y-4">
      <p class="text-sm text-slate-600">
        {{ t('account.detail.confirmStatusMsg', {
          name: account?.fullName, status: pendingStatus === UserStatusEnum.ACTIVE ?
            t('account.detail.enable') : t('account.detail.disable')
        }) }}
      </p>
      <div class="flex justify-end gap-3">
        <Button variant="outline"
                @click="confirmStatusOpen = false">{{ t('common.cancel') }}</Button>
        <Button @click="confirmStatusChange">{{ t('common.confirm') }}</Button>
      </div>
    </div>
  </Modal>

  <Modal :open="confirmPermOpen"
         :title="t('account.detail.confirmPermissionChange')"
         @update:open="(v) => (confirmPermOpen = v)">
    <div class="space-y-4">
      <p class="text-sm text-slate-600">
        {{ t('account.detail.confirmPermissionMsg', {
          name: account?.fullName, permission: pendingRole ? t(UserRoleI18nKeyMap[pendingRole]) : ''
        }) }}
      </p>
      <div class="flex justify-end gap-3">
        <Button variant="outline"
                @click="confirmPermOpen = false">{{ t('common.cancel') }}</Button>
        <Button @click="confirmRoleChange">{{ t('common.confirm') }}</Button>
      </div>
    </div>
  </Modal>
</template>

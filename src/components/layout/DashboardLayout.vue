<script setup lang="ts">
import { computed, onMounted, ref, watch, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Users, Key, Coins, Package, CheckCircle, LockKeyhole, LogOut, User } from 'lucide-vue-next'
import DropdownMenu from '../ui/DropdownMenu.vue'
import DropdownMenuTrigger from '../ui/DropdownMenuTrigger.vue'
import DropdownMenuContent from '../ui/DropdownMenuContent.vue'
import DropdownMenuItem from '../ui/DropdownMenuItem.vue'
import { toast } from '../../composables/useToast'
import { logout as authLogout, getUserInfo, type UserInfo } from '../../services/auth/api'
import { i18n } from '../../i18n'
import { usePermissionStore } from '../../store/permission'
import { shouldShowMenu, getRoutePermissions } from '../../config/permissions'
import { UserRoleEnum, UserRoleI18nKeyMap } from '../../enums/account/userRoleEnum'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

type NavItem = {
  label: string
  to: string
  icon: Component
  /** 是否只在开发环境显示 */
  devOnly?: boolean
}

const allNavItems: NavItem[] = [
  { label: 'nav.account', to: '/account', icon: Users },
  { label: 'nav.multisig', to: '/multisig', icon: Key },
  { label: 'nav.token', to: '/token-list', icon: Coins },
  { label: 'nav.asset', to: '/asset', icon: Package },
  { label: 'nav.approval', to: '/approval', icon: CheckCircle },
]

const route = useRoute()
const router = useRouter()
const activePath = computed(() => route.path)

// 权限 store
const permissionStore = usePermissionStore()

// 用户信息状态
const userInfo = ref<UserInfo | null>(null)

// 根据权限过滤菜单项
const navItems = computed(() => {
  return allNavItems.filter(item => {
    // 开发环境专用菜单：只在开发环境显示，不需要权限检查
    // if (item.devOnly) {
    //   return import.meta.env.DEV || import.meta.env.MODE === 'development'
    // }
    // 普通菜单：需要权限检查
    return shouldShowMenu(item.to, permissionStore.permissions)
  })
})

const userEmail = computed(() => userInfo.value?.email || sessionStorage.getItem('auth:email') || '-')

const userName = computed(() => {
  if (userInfo.value?.fullName) {
    return userInfo.value.fullName
  }
  // 回退到email前缀
  const email = userEmail.value
  if (!email || email === '-') return '-'
  return email.split('@')[0] || '-'
})

const userPermission = computed(() => {
  if (userInfo.value?.roles && userInfo.value.roles.length > 0) {
    const roleNames = userInfo.value.roles.map(role => {
      return t(UserRoleI18nKeyMap[role as UserRoleEnum]) || role
    }) || []
    return roleNames.join(', ')
  }
  return sessionStorage.getItem('auth:permission') || '-'
})

// 组件挂载时获取用户信息
onMounted(async () => {
  try {
    const info = await getUserInfo()
    console.log(info)
    if (info) {
      userInfo.value = info
      permissionStore.setUserInfo(info)
    }
  } catch (error) {
    console.error('Failed to get user info:', error)
    // 即使获取用户信息失败，也不影响页面使用
    // 可以从 sessionStorage 读取基本信息作为降级方案
  }
})

watch(
  () => permissionStore.permissions,
  (permissions) => {
    const requiredPermissions = getRoutePermissions(route.path)
    if (requiredPermissions.length === 0) return
    const hasAccess = requiredPermissions.some(perm => permissions.includes(perm))
    if (!hasAccess) {
      const firstAvailable = navItems.value[0]?.to ?? '/403'
      router.replace(firstAvailable)
    }
  },
  { deep: true }
)

function isActive(to: string) {
  return activePath.value === to || activePath.value.startsWith(to + '/')
}

function logout() {
  authLogout()
  toast(String(i18n.global.t('toast.loggedOut')))
  router.push('/login')
}

// 已移除未使用的語言切換代碼

// 点击标题跳转到第一个菜单
function navigateToFirstMenu() {
  const first = navItems.value[0]
  router.push(first ? first.to : '/404')
}
</script>

<template>
  <div class="h-screen flex overflow-hidden bg-slate-100">
    <!-- 侧边栏 -->
    <aside class="w-44 flex-shrink-0 bg-white flex flex-col border-r border-slate-200">
      <!-- Logo区 -->
      <div class="h-16 flex items-center px-4 border-b border-slate-100 flex-shrink-0">
        <div class="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity w-full"
             @click="navigateToFirstMenu">
          <div class="w-7 h-7 flex items-center justify-center flex-shrink-0">
            <img src="../../assets/cube.png"
                 alt="Asset Management"
                 class="w-7 h-7 rounded-full" />
          </div>
          <div class="text-slate-900 text-xs font-extrabold tracking-tight whitespace-nowrap">{{ $t('app.title') }}
          </div>
        </div>
      </div>

      <!-- 导航区 -->
      <nav class="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
        <RouterLink v-for="item in navItems"
                    :key="item.to"
                    :to="item.to"
                    class="flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all text-sm font-medium"
                    :class="isActive(item.to) ? 'sidebar-active' : ''">
          <component :is="item.icon"
                     class="w-5 h-5 flex-shrink-0"
                     :class="{ 'scale-x-[-1]': item.to === '/token-list' }"
                     aria-hidden="true" />
          <span class="truncate">{{ $t(item.label) }}</span>
        </RouterLink>
      </nav>

      <!-- 用户区 -->
      <div class="p-4 bg-white border-t border-slate-200 flex-shrink-0 relative">
        <!-- 语言切换按钮 - 已隐藏 -->
        <!-- <button
          type="button"
          class="w-full h-9 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
          :class="{ 'animate-spin-once': isRotating }"
          @click="cycleLocale"
          :aria-label="$t('common.language')"
        >
          <span class="text-xs font-semibold text-slate-700">{{ localeChip(currentLocale) }}</span>
        </button> -->

        <!-- 用户菜单 -->
        <DropdownMenu>
          <DropdownMenuTrigger>
            <button type="button"
                    class="w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                    :aria-label="$t('common.userMenu')">
              <div
                   class="w-8 h-8 rounded-full bg-brand-gradient text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                <User class="w-4 h-4" />
              </div>
              <div class="flex-1 min-w-0 text-left">
                <div class="text-xs font-medium text-slate-700 truncate">{{ userName }}</div>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start"
                               class="min-w-[280px] bottom-full mb-2">
            <div class="px-4 py-4">
              <div class="flex items-center gap-3 mb-4">
                <div
                     class="w-10 h-10 rounded-full bg-brand-gradient text-white flex items-center justify-center flex-shrink-0 shadow-md">
                  <User class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <div class="text-base font-semibold text-slate-900 truncate">{{ userName }}</div>
                </div>
              </div>

              <div class="space-y-3">
                <div>
                  <div class="text-xs font-medium text-slate-500 mb-1">{{ $t('common.email') }}</div>
                  <div class="text-sm text-slate-900 break-all">{{ userEmail || '-' }}</div>
                </div>
                <div>
                  <div class="text-xs font-medium text-slate-500 mb-1">{{ $t('account.permission') }}</div>
                  <div class="text-sm text-slate-900">{{ userPermission || '-' }}</div>
                </div>
              </div>
            </div>

            <div class="h-px bg-slate-200" />

            <DropdownMenuItem @select="router.push('/update-password')">
              <LockKeyhole class="w-4 h-4 text-slate-600"
                           aria-hidden="true" />
              <span>{{ $t('account.changePassword') }}</span>
            </DropdownMenuItem>
            <DropdownMenuItem class="text-red-600 hover:bg-red-50"
                              @select="logout">
              <LogOut class="w-4 h-4 text-red-600"
                      aria-hidden="true" />
              <span>{{ $t('common.logout') }}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="flex-1 flex flex-col overflow-hidden bg-slate-100">
      <!-- 内容区 - 包含页面自己的Header和内容 -->
      <div class="flex-1 overflow-auto">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
@keyframes spin-once {
  0% {
    transform: rotateX(0deg);
    opacity: 1;
  }

  50% {
    transform: rotateX(90deg);
    opacity: 0.3;
  }

  100% {
    transform: rotateX(180deg);
    opacity: 1;
  }
}

.animate-spin-once {
  animation: spin-once 0.4s ease-in-out;
}
</style>

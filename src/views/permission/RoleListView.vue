<script setup lang="ts">
import { ref } from 'vue'

// 权限数据结构
interface PermissionItem {
  page: string
  action: string
  permission: string
  constant: string
}

interface PermissionModule {
  name: string
  items: PermissionItem[]
}

// 所有权限配置数据
const permissionModules = ref<PermissionModule[]>([
  {
    name: '代币管理模块',
    items: [
      { page: 'TokenListView.vue', action: '新增代币', permission: 'token.create', constant: 'TOKEN_PERMISSIONS.CREATE' },
      { page: 'TokenListView.vue', action: '查看详情', permission: 'token.view', constant: 'TOKEN_PERMISSIONS.VIEW' },
      { page: 'TokenDetailView.vue', action: '发行管理', permission: 'token.manage', constant: 'TOKEN_PERMISSIONS.MANAGE' },
      { page: 'TokenDetailView.vue', action: '鑄造 (Mint)', permission: 'token.mint.create', constant: 'TOKEN_PERMISSIONS.MINT_CREATE' },
      { page: 'TokenDetailView.vue', action: '銷毀 (Burn)', permission: 'token.burn.create', constant: 'TOKEN_PERMISSIONS.BURN_CREATE' },
    ]
  },
  {
    name: '账户管理模块',
    items: [
      { page: 'AccountListView.vue', action: '操作日志', permission: 'user.manage', constant: 'USER_PERMISSIONS.MANAGE' },
      { page: 'AccountListView.vue', action: '新增账号', permission: 'user.manage', constant: 'USER_PERMISSIONS.MANAGE' },
      { page: 'AccountListView.vue', action: '查看详情', permission: 'user.manage', constant: 'USER_PERMISSIONS.MANAGE' },
      { page: 'AccountListView.vue', action: '编辑账号', permission: 'user.manage', constant: 'USER_PERMISSIONS.MANAGE' },
      { page: 'AccountListView.vue', action: '删除账号', permission: 'user.manage', constant: 'USER_PERMISSIONS.MANAGE' },
      { page: 'AccountHistoryView.vue', action: '导出CSV', permission: 'user.manage', constant: 'USER_PERMISSIONS.MANAGE' },
    ]
  },
  {
    name: '多签管理模块',
    items: [
      { page: 'MultisigView.vue', action: '查看详情', permission: 'multisig.view', constant: 'MULTISIG_PERMISSIONS.VIEW' },
    ]
  },
  {
    name: '资产管理模块',
    items: [
      { page: 'AssetView.vue', action: '转账操作', permission: 'asset.manage', constant: 'ASSET_PERMISSIONS.MANAGE' },
      { page: 'AssetView.vue', action: '分发操作', permission: 'asset.manage', constant: 'ASSET_PERMISSIONS.MANAGE' },
    ]
  },
  {
    name: '审核管理模块',
    items: [
      { page: 'ApprovalView.vue', action: '查看详情', permission: 'approval.view', constant: 'APPROVAL_PERMISSIONS.VIEW' },
      { page: 'ApprovalView.vue', action: '审批通过', permission: 'approval.approve', constant: 'APPROVAL_PERMISSIONS.APPROVE' },
      { page: 'ApprovalView.vue', action: '审批驳回', permission: 'approval.approve', constant: 'APPROVAL_PERMISSIONS.APPROVE' },
    ]
  },
])

// 获取权限标签的颜色
function getPermissionColor(permission: string): string {
  if (permission.startsWith('user.')) return 'bg-purple-100 text-purple-700 border-purple-200'
  if (permission.startsWith('token.')) return 'bg-blue-100 text-blue-700 border-blue-200'
  if (permission.startsWith('asset.')) return 'bg-green-100 text-green-700 border-green-200'
  if (permission.startsWith('approval.')) return 'bg-orange-100 text-orange-700 border-orange-200'
  return 'bg-slate-100 text-slate-700 border-slate-200'
}

// 获取模块徽章颜色
function getModuleBadgeColor(moduleName: string): string {
  if (moduleName.includes('代币')) return 'bg-blue-500'
  if (moduleName.includes('账户')) return 'bg-purple-500'
  if (moduleName.includes('多签')) return 'bg-indigo-500'
  if (moduleName.includes('资产')) return 'bg-green-500'
  if (moduleName.includes('审核')) return 'bg-orange-500'
  return 'bg-slate-500'
}

// 统计总数
const totalPermissions = ref(
  permissionModules.value.reduce((sum, module) => sum + module.items.length, 0)
)
</script>

<template>
  <div class="space-y-6">
    <!-- 页头 -->
    <header class="h-16 bg-white px-8 flex items-center justify-between sticky top-0 z-40 border-b border-slate-200">
      <div class="flex items-center gap-3">
        <h2 class="text-lg font-bold text-slate-800">权限配置总览</h2>
        <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--primary)] text-white">
          {{ totalPermissions }} 项权限
        </span>
      </div>
    </header>

    <!-- 说明卡片 -->
    <div class="px-8">
      <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
        <div class="flex items-start gap-4">
          <div class="flex-shrink-0 w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 class="text-lg font-semibold text-slate-800 mb-2">关于本页面</h3>
            <p class="text-sm text-slate-600 leading-relaxed mb-2">
              本页面展示了系统中所有的按钮级权限控制配置。每个按钮操作都关联到具体的权限编码，通过 <code class="px-1.5 py-0.5 bg-white rounded text-xs font-mono border border-slate-300">v-perms</code> 指令实现前端权限控制。
            </p>
            <p class="text-sm text-slate-600 leading-relaxed">
              <strong>实现方式：</strong>使用 v-perms 指令控制按钮显示，hasPermission() 函数进行逻辑层二次验证。
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- 权限列表 -->
    <div class="px-8 space-y-6">
      <div v-for="(module, index) in permissionModules" :key="index" class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <!-- 模块标题 -->
        <div class="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div class="flex items-center gap-3">
            <div :class="[getModuleBadgeColor(module.name), 'w-2 h-2 rounded-full']"></div>
            <h3 class="text-base font-bold text-slate-800">{{ module.name }}</h3>
            <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-slate-700">
              {{ module.items.length }} 项
            </span>
          </div>
        </div>

        <!-- 权限表格 -->
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-slate-50 hover:bg-slate-50 border-b border-slate-200">
                <th class="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider h-12">页面</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider h-12">按钮/操作</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider h-12">权限编码</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider h-12">权限常量</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="(item, itemIndex) in module.items" :key="itemIndex" class="hover:bg-slate-50 transition-colors h-16 border-b border-slate-100">
                <td class="px-6 py-4">
                  <code class="text-xs font-mono text-slate-700 bg-slate-100 px-2 py-1 rounded">{{ item.page }}</code>
                </td>
                <td class="px-6 py-4">
                  <span class="text-sm font-medium text-slate-900">{{ item.action }}</span>
                </td>
                <td class="px-6 py-4">
                  <span :class="[getPermissionColor(item.permission), 'inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border']">
                    {{ item.permission }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <code class="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">{{ item.constant }}</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 权限常量说明 -->
    <div class="px-8 pb-8">
      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 class="text-base font-bold text-slate-800 mb-4">权限常量定义位置</h3>
        <div class="space-y-2 text-sm text-slate-600">
          <p>所有权限常量定义在 <code class="px-1.5 py-0.5 bg-slate-100 rounded text-xs font-mono">src/config/permissions.ts</code> 文件中：</p>
          <ul class="list-disc list-inside space-y-1 ml-4">
            <li><code class="px-1.5 py-0.5 bg-purple-50 rounded text-xs font-mono text-purple-700">USER_PERMISSIONS</code> - 用户管理权限</li>
            <li><code class="px-1.5 py-0.5 bg-blue-50 rounded text-xs font-mono text-blue-700">TOKEN_PERMISSIONS</code> - 代币管理权限</li>
            <li><code class="px-1.5 py-0.5 bg-green-50 rounded text-xs font-mono text-green-700">ASSET_PERMISSIONS</code> - 资产管理权限</li>
            <li><code class="px-1.5 py-0.5 bg-orange-50 rounded text-xs font-mono text-orange-700">APPROVAL_PERMISSIONS</code> - 审核管理权限</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
code {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}
</style>

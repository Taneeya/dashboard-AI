/**
 * 权限配置文件
 *
 * 基于后端接口返回的 permissions 数组进行权限控制
 * 所有权限编码都来自于接口，不在本地硬编码用户权限
 */

// ==================== 权限编码定义 ====================

/**
 * 用户管理权限
 */
export const USER_PERMISSIONS = {
  MANAGE: 'user.manage', // 用户管理（账号管理页面）
  CREATE: 'user.create', // 新增账号
} as const

/**
 * 账号管理权限
 */
export const ACCOUNT_PERMISSIONS = {
  LIST: 'account.list', // 查看账号列表（操作日志列表、导出日志）
} as const

/**
 * 多签管理权限
 */
export const MULTISIG_PERMISSIONS = {
  VIEW: 'multisig.view', // 多签管理（多签管理页面、多签列表、多签详情）
} as const

/**
 * 代币管理权限
 */
export const TOKEN_PERMISSIONS = {
  VIEW: 'token.view', // 查看代币（代币管理页面、代币列表、代币详情）
  CREATE: 'token.create', // 新增代币
  UPDATE: 'token.update', // 编辑代币
  MANAGE: 'token.manage', // 代币管理（菜单入口）
  MINT_CREATE: 'token.mint.create', // 发起铸造（发行管理-接收按钮）
  BURN_CREATE: 'token.burn.create', // 发起销毁（发行管理-销毁按钮）
  CONTRACT_CREATE: 'token.contract.create', // 新增合约
  ISSUANCE_CREATE: 'token.issuance.create', // 发行代币
} as const

/**
 * 资产管理权限
 */
export const ASSET_PERMISSIONS = {
  MANAGE: 'asset.manage', // 资产管理（资产管理页面、转账、分发）
} as const

/**
 * 审核管理权限
 */
export const APPROVAL_PERMISSIONS = {
  VIEW: 'approval.view', // 查看审批（审核管理页面、审批列表）
  APPROVE: 'approval.approve', // 审批操作（通过、驳回按钮）
} as const

/**
 * 审计日志权限
 */
export const AUDIT_PERMISSIONS = {
  LIST: 'audit.list', // 查看审计日志列表
  EXPORT: 'audit.export', // 导出审计日志
} as const

/**
 * 角色管理权限
 */
export const ROLE_PERMISSIONS = {
  LIST: 'role.list', // 查看角色列表
} as const

/**
 * 所有权限编码（扁平化，便于类型检查）
 */
export const ALL_PERMISSIONS = {
  ...USER_PERMISSIONS,
  ...ACCOUNT_PERMISSIONS,
  ...MULTISIG_PERMISSIONS,
  ...TOKEN_PERMISSIONS,
  ...ASSET_PERMISSIONS,
  ...APPROVAL_PERMISSIONS,
  ...AUDIT_PERMISSIONS,
  ...ROLE_PERMISSIONS,
} as const

/**
 * 权限编码类型
 */
export type PermissionCode = (typeof ALL_PERMISSIONS)[keyof typeof ALL_PERMISSIONS]

// ==================== 路由权限配置 ====================

/**
 * 路由权限映射表
 *
 * key: 路由路径（支持前缀匹配）
 * value: 需要的权限（数组表示满足任一即可）
 */
export const ROUTE_PERMISSIONS: Record<string, string[]> = {
  // 账号管理
  '/account': [USER_PERMISSIONS.MANAGE],

  // 多签管理
  '/multisig': [MULTISIG_PERMISSIONS.VIEW],

  // 代币管理
  '/token-list': [TOKEN_PERMISSIONS.VIEW],

  // 资产管理
  '/asset': [ASSET_PERMISSIONS.MANAGE],

  // 审核管理
  '/approval': [APPROVAL_PERMISSIONS.VIEW],
}

// ==================== 菜单权限配置 ====================

/**
 * 菜单项权限配置
 */
export type MenuPermission = {
  /** 菜单路径 */
  path: string
  /** 需要的权限（数组表示满足任一即可） */
  permissions: string[]
}

/**
 * 导航菜单权限映射
 */
export const MENU_PERMISSIONS: MenuPermission[] = [
  {
    path: '/account',
    permissions: [USER_PERMISSIONS.MANAGE],
  },
  {
    path: '/multisig',
    permissions: [MULTISIG_PERMISSIONS.VIEW],
  },
  {
    path: '/token-list',
    permissions: [TOKEN_PERMISSIONS.VIEW],
  },
  {
    path: '/asset',
    permissions: [ASSET_PERMISSIONS.MANAGE],
  },
  {
    path: '/approval',
    permissions: [APPROVAL_PERMISSIONS.VIEW],
  },
]

// ==================== 角色权限配置（参考，实际以后端返回为准） ====================

/**
 * 角色编码
 *
 * 注意：这只是参考配置，实际角色和权限关系由后端返回
 * 前端只根据后端返回的 permissions 数组进行权限控制
 */
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN', // 管理员（拥有全部权限）
  TOKEN_MANAGER: 'TOKEN_MANAGER', // 代币管理
  ASSET_MANAGER: 'ASSET_MANAGER', // 资产管理
} as const

export type RoleCode = (typeof ROLES)[keyof typeof ROLES]

/**
 * 角色权限映射（仅供参考）
 *
 * 实际权限以后端返回的 user.permissions 数组为准
 */
export const ROLE_PERMISSION_MAP: Record<RoleCode, string[]> = {
  // 管理员 - 账号管理 + 多签管理
  [ROLES.SUPER_ADMIN]: [
    USER_PERMISSIONS.MANAGE,
    MULTISIG_PERMISSIONS.VIEW,
  ],

  // 代币管理 - 代币管理 + 审批
  [ROLES.TOKEN_MANAGER]: [
    TOKEN_PERMISSIONS.VIEW,
    TOKEN_PERMISSIONS.CREATE,
    TOKEN_PERMISSIONS.UPDATE,
    TOKEN_PERMISSIONS.MANAGE,
    TOKEN_PERMISSIONS.MINT_CREATE,
    TOKEN_PERMISSIONS.BURN_CREATE,
    TOKEN_PERMISSIONS.CONTRACT_CREATE,
    TOKEN_PERMISSIONS.ISSUANCE_CREATE,
    APPROVAL_PERMISSIONS.VIEW,
    APPROVAL_PERMISSIONS.APPROVE,
  ],

  // 资产管理 - 资产管理 + 审批
  [ROLES.ASSET_MANAGER]: [
    ASSET_PERMISSIONS.MANAGE,
    APPROVAL_PERMISSIONS.VIEW,
    APPROVAL_PERMISSIONS.APPROVE,
  ],
}

// ==================== 工具函数 ====================

/**
 * 获取路由所需权限
 * @param path 路由路径
 * @returns 权限数组，如果路由不需要权限则返回空数组
 */
export function getRoutePermissions(path: string): string[] {
  // 精确匹配
  if (ROUTE_PERMISSIONS[path]) {
    return ROUTE_PERMISSIONS[path]
  }

  // 前缀匹配（支持动态路由，如 /token-list/:id）
  for (const [routePath, permissions] of Object.entries(ROUTE_PERMISSIONS)) {
    if (path.startsWith(routePath + '/')) {
      return permissions
    }
  }

  return []
}

/**
 * 检查菜单项是否应该显示
 * @param menuPath 菜单路径
 * @param userPermissions 用户权限列表
 * @returns 是否显示
 */
export function shouldShowMenu(menuPath: string, userPermissions: string[]): boolean {
  const menuConfig = MENU_PERMISSIONS.find(m => m.path === menuPath)

  if (!menuConfig) {
    // 未配置权限的菜单默认显示
    return true
  }

  // 检查用户是否有任一所需权限
  return menuConfig.permissions.some(perm => userPermissions.includes(perm))
}

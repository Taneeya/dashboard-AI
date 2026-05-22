export type AuthSession = {
  token: string | null
  tempToken: string | null
  refreshToken: string | null
  email: string | null
  hasChangedPassword: boolean
  resetToFirstLogin: boolean
  twoFaSecret: string | null
  twoFaBound: boolean
  twoFaVerified: boolean
}

const keys = {
  token: 'auth:token',
  tempToken: 'auth:tempToken',
  refreshToken: 'auth:refreshToken',
  email: 'auth:email',
  hasChangedPassword: 'auth:hasChangedPassword',
  resetToFirstLogin: 'auth:resetToFirstLogin',
  twoFaSecret: 'auth:2faSecret',
  twoFaBound: 'auth:2faBound',
  twoFaVerified: 'auth:2faVerified',
} as const

function getBool(key: string) {
  return sessionStorage.getItem(key) === 'true'
}

function setBool(key: string, value: boolean) {
  sessionStorage.setItem(key, value ? 'true' : 'false')
}

export function readAuthSession(): AuthSession {
  if (typeof window === 'undefined') {
    return {
      token: null,
      tempToken: null,
      refreshToken: null,
      email: null,
      hasChangedPassword: false,
      resetToFirstLogin: false,
      twoFaSecret: null,
      twoFaBound: false,
      twoFaVerified: false,
    }
  }

  return {
    token: sessionStorage.getItem(keys.token),
    tempToken: sessionStorage.getItem(keys.tempToken),
    refreshToken: sessionStorage.getItem(keys.refreshToken),
    email: sessionStorage.getItem(keys.email),
    hasChangedPassword: getBool(keys.hasChangedPassword),
    resetToFirstLogin: getBool(keys.resetToFirstLogin),
    twoFaSecret: sessionStorage.getItem(keys.twoFaSecret),
    twoFaBound: getBool(keys.twoFaBound),
    twoFaVerified: getBool(keys.twoFaVerified),
  }
}

export function writeAuthSession(patch: Partial<AuthSession>) {
  if (typeof window === 'undefined') return

  if (patch.token !== undefined) {
    if (patch.token) sessionStorage.setItem(keys.token, patch.token)
    else sessionStorage.removeItem(keys.token)
  }
  if (patch.tempToken !== undefined) {
    if (patch.tempToken) sessionStorage.setItem(keys.tempToken, patch.tempToken)
    else sessionStorage.removeItem(keys.tempToken)
  }
  if (patch.refreshToken !== undefined) {
    if (patch.refreshToken) sessionStorage.setItem(keys.refreshToken, patch.refreshToken)
    else sessionStorage.removeItem(keys.refreshToken)
  }
  if (patch.email !== undefined) {
    if (patch.email) sessionStorage.setItem(keys.email, patch.email)
    else sessionStorage.removeItem(keys.email)
  }
  if (patch.hasChangedPassword !== undefined) setBool(keys.hasChangedPassword, patch.hasChangedPassword)
  if (patch.resetToFirstLogin !== undefined) setBool(keys.resetToFirstLogin, patch.resetToFirstLogin)
  if (patch.twoFaSecret !== undefined) {
    if (patch.twoFaSecret) sessionStorage.setItem(keys.twoFaSecret, patch.twoFaSecret)
    else sessionStorage.removeItem(keys.twoFaSecret)
  }
  if (patch.twoFaBound !== undefined) setBool(keys.twoFaBound, patch.twoFaBound)
  if (patch.twoFaVerified !== undefined) setBool(keys.twoFaVerified, patch.twoFaVerified)
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return
  // 清除 sessionStorage
  sessionStorage.removeItem(keys.token)
  sessionStorage.removeItem(keys.tempToken)
  sessionStorage.removeItem(keys.refreshToken)
  sessionStorage.removeItem(keys.email)
  sessionStorage.removeItem(keys.hasChangedPassword)
  sessionStorage.removeItem(keys.resetToFirstLogin)
  sessionStorage.removeItem(keys.twoFaSecret)
  sessionStorage.removeItem(keys.twoFaBound)
  sessionStorage.removeItem(keys.twoFaVerified)

  // 清除 localStorage 中的权限数据（与 permission store 保持一致）
  localStorage.removeItem('auth:permissions')
  localStorage.removeItem('auth:roles')
}

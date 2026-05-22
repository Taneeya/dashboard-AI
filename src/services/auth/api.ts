import { clearAuthSession, readAuthSession, writeAuthSession } from './storage'
import { validatePassword } from './password'
import { api } from '../../api/client'
import { passwordEncryptor } from '../../utils/crypto'
import type { ControllerSwaggerUserDTO } from '../../api'

export type LoginNextStep = 'change-password' | 'setup-2fa' | 'verify-2fa' | 'completed'

export type LoginResult =
  | { ok: true; next: LoginNextStep }
  | { ok: false; message: string }

export async function loginWithEmailPassword(email: string, password: string): Promise<LoginResult> {
  const cleanEmail = email.trim()
  if (!cleanEmail.includes('@') || password.length < 8) {
    return { ok: false, message: '電郵或密碼錯誤' }
  }

  try {
    // 构建登录请求参数
    let loginParams: any = { email: cleanEmail }

    // 使用密码加密（如果公钥已加载）
    if (passwordEncryptor.isReady()) {
      try {
        const { encryptedPassword, keyId } = passwordEncryptor.encrypt(password)
        loginParams.encryptedPassword = encryptedPassword
        loginParams.keyId = keyId
        console.log('[Login] Using encrypted password')
      } catch (encryptError) {
        console.warn('[Login] Encryption failed, fallback to plaintext:', encryptError)
        loginParams.password = password
      }
    } else {
      // 降级到明文模式
      loginParams.password = password
      console.warn('[Login] Public key not ready, using plaintext password')
    }

    const response = await api.auth.loginCreate(loginParams)

    const data = response.data as any
    console.log('[Login] API response data:', JSON.stringify(data))
    // 后端返回 accessToken 或 tempToken，根据 nextStep 判断
    const { accessToken, tempToken: respTempToken, refreshToken, nextStep, user } = data || {}
    console.log('[Login] nextStep:', nextStep)
    console.log('[Login] accessToken:', accessToken ? 'exists' : 'empty')
    console.log('[Login] tempToken:', respTempToken ? 'exists' : 'empty')

    // 根据 nextStep 设置状态（统一转为大写比较）
    // 空字符串或未定义表示登录完成
    const step = (nextStep || '').toUpperCase() || 'COMPLETED'

    // 根据 nextStep 判断 token 类型：
    // - COMPLETED: 后端返回 accessToken，是正式token
    // - 其他情况 (CHANGE_PASSWORD, SETUP_2FA, VERIFY_2FA): 后端返回 tempToken，用于后续验证流程
    const isCompleted = step === 'COMPLETED'

    // 保存 token 到本地存储
    // 只有 COMPLETED 时使用 accessToken，其他流程都使用 tempToken
    const sessionData = {
      token: isCompleted ? (accessToken || '') : '',
      tempToken: isCompleted ? '' : (respTempToken || ''),
      refreshToken: refreshToken || '',
      email: cleanEmail,
      // 根据 nextStep 判断状态
      hasChangedPassword: step !== 'CHANGE_PASSWORD',
      twoFaBound: step !== 'SETUP_2FA' && step !== 'CHANGE_PASSWORD',
      twoFaVerified: step === 'COMPLETED',
    }
    console.log('[Login] About to store session:', {
      token: sessionData.token ? 'set' : 'empty',
      tempToken: sessionData.tempToken ? 'set' : 'empty',
      refreshToken: sessionData.refreshToken ? 'set' : 'empty',
    })
    writeAuthSession(sessionData)

    // 验证存储结果
    console.log('[Login] After storage - sessionStorage tempToken:', sessionStorage.getItem('auth:tempToken') ? 'exists' : 'empty')
    console.log('[Login] After storage - sessionStorage token:', sessionStorage.getItem('auth:token') ? 'exists' : 'empty')

    // 如果登录完成,存储用户权限到 store
    if (isCompleted && user) {
      const { usePermissionStore } = await import('../../store/permission')
      const permissionStore = usePermissionStore()
      permissionStore.setUserInfo(user)
      console.log('[Login] Permissions stored:', user.permissions)
    }

    // 根据 nextStep 返回下一步操作
    switch (step) {
      case 'CHANGE_PASSWORD':
        return { ok: true, next: 'change-password' }
      case 'SETUP_2FA':
        return { ok: true, next: 'setup-2fa' }
      case 'VERIFY_2FA':
        return { ok: true, next: 'verify-2fa' }
      case 'COMPLETED':
      default:
        return { ok: true, next: 'completed' }
    }
  } catch (error: any) {
    return { ok: false, message: error?.message || '登入失敗，請稍後重試' }
  }
}

export type ChangeFirstLoginPasswordResult =
  | { ok: true; next: LoginNextStep }
  | { ok: false; message: string }

export async function changeFirstLoginPassword(oldPassword: string, newPassword: string, confirmPassword: string): Promise<ChangeFirstLoginPasswordResult> {
  if (newPassword !== confirmPassword) return { ok: false, message: '兩次輸入的密碼不一致' }
  if (!validatePassword(newPassword)) return { ok: false, message: '密碼不符合要求' }

  try {
    // 构建修改密码请求参数
    let changePasswordParams: any = {}

    // 使用密码加密（如果公钥已加载）
    if (passwordEncryptor.isReady()) {
      try {
        const { encryptedPassword: encryptedOld, keyId } = passwordEncryptor.encrypt(oldPassword)
        const { encryptedPassword: encryptedNew } = passwordEncryptor.encrypt(newPassword)
        changePasswordParams.encryptedOldPassword = encryptedOld
        changePasswordParams.encryptedNewPassword = encryptedNew
        changePasswordParams.keyId = keyId
        console.log('[ChangeFirstPassword] Using encrypted passwords')
      } catch (encryptError) {
        console.warn('[ChangeFirstPassword] Encryption failed, fallback to plaintext:', encryptError)
        changePasswordParams.oldPassword = oldPassword
        changePasswordParams.newPassword = newPassword
      }
    } else {
      // 降级到明文模式
      changePasswordParams.oldPassword = oldPassword
      changePasswordParams.newPassword = newPassword
      console.warn('[ChangeFirstPassword] Public key not ready, using plaintext passwords')
    }

    // 使用临时token修改密码接口
    const response = await api.auth.tempChangePasswordCreate(changePasswordParams)

    const { nextStep } = response.data || {}
    writeAuthSession({ hasChangedPassword: true })

    // 返回下一步操作
    switch (nextStep) {
      case 'SETUP_2FA':
        return { ok: true, next: 'setup-2fa' }
      case 'VERIFY_2FA':
        return { ok: true, next: 'verify-2fa' }
      case 'COMPLETED':
      default:
        return { ok: true, next: 'completed' }
    }
  } catch (error: any) {
    return { ok: false, message: error?.message || '修改密碼失敗，請稍後重試' }
  }
}

export type UpdatePasswordResult = { ok: true } | { ok: false; message: string }

export async function updatePassword(currentPassword: string, newPassword: string, confirmPassword: string) {
  if (!currentPassword) return { ok: false, message: '請輸入目前密碼' } as const
  if (newPassword !== confirmPassword) return { ok: false, message: '兩次輸入的密碼不一致' } as const
  if (!validatePassword(newPassword)) return { ok: false, message: '密碼不符合要求' } as const
  if (currentPassword === newPassword) return { ok: false, message: '新密碼不能與目前密碼相同' } as const

  try {
    // 构建修改密码请求参数
    let changePasswordParams: any = {}

    // 使用密码加密（如果公钥已加载）
    if (passwordEncryptor.isReady()) {
      try {
        const { encryptedPassword: encryptedOld, keyId } = passwordEncryptor.encrypt(currentPassword)
        const { encryptedPassword: encryptedNew } = passwordEncryptor.encrypt(newPassword)
        changePasswordParams.encryptedOldPassword = encryptedOld
        changePasswordParams.encryptedNewPassword = encryptedNew
        changePasswordParams.keyId = keyId
        console.log('[UpdatePassword] Using encrypted passwords')
      } catch (encryptError) {
        console.warn('[UpdatePassword] Encryption failed, fallback to plaintext:', encryptError)
        changePasswordParams.oldPassword = currentPassword
        changePasswordParams.newPassword = newPassword
      }
    } else {
      // 降级到明文模式
      changePasswordParams.oldPassword = currentPassword
      changePasswordParams.newPassword = newPassword
      console.warn('[UpdatePassword] Public key not ready, using plaintext passwords')
    }

    // 使用 API 实例调用修改密码接口
    await api.auth.changePasswordCreate(changePasswordParams)

    return { ok: true } as const
  } catch (error: any) {
    return { ok: false, message: error?.message || '修改密碼失敗，請稍後重試' } as const
  }
}

export async function logout() {
  try {
    await api.auth.logoutCreate()
  } catch {
    // 即使接口调用失败，也清除本地session
  } finally {
    // 清除本地session
    clearAuthSession()
    // 清除权限store
    const { usePermissionStore } = await import('../../store/permission')
    const permissionStore = usePermissionStore()
    permissionStore.clearPermissions()
    // 跳转到登录页面
    window.location.href = '/login'
  }
}

// ===================== 2FA 相关功能 =====================

export type Setup2FAResult =
  | { ok: true; qrCode: string; secret: string; manualEntryKey: string }
  | { ok: false; message: string }

/**
 * 设置2FA - 获取QR码和密钥
 */
export async function setup2FA(): Promise<Setup2FAResult> {
  try {
    const response = await api.auth['2FaSetupCreate']()
    const { qrCode, secret, manualEntryKey } = response.data || {}

    if (!qrCode || !secret) {
      return { ok: false, message: '獲取2FA設置信息失敗' }
    }

    return {
      ok: true,
      qrCode: qrCode,
      secret: secret,
      manualEntryKey: manualEntryKey || secret,
    }
  } catch (error: any) {
    return { ok: false, message: error?.message || '獲取2FA設置信息失敗，請稍後重試' }
  }
}

export type Confirm2FAResult =
  | { ok: true; next: LoginNextStep }
  | { ok: false; message: string }

/**
 * 确认2FA绑定 - 验证TOTP码并激活2FA
 */
export async function confirm2FA(code: string): Promise<Confirm2FAResult> {
  if (!/^\d{6}$/.test(code)) {
    return { ok: false, message: '請輸入6位數字驗證碼' }
  }

  try {
    const response = await api.auth['2FaConfirmCreate']({ code })

    const { accessToken, refreshToken, user } = response.data || {}

    // 2FA确认成功后，更新token为正式token
    writeAuthSession({
      token: accessToken || '',
      refreshToken: refreshToken || '',
      twoFaBound: true,
    })

    sessionStorage.setItem('auth:2faVerified', 'true')
    // 如果完成,存储用户权限
    if (user) {
      const { usePermissionStore } = await import('../../store/permission')
      const permissionStore = usePermissionStore()
      // permissionStore.setPermissions(user.permissions || [])
      // permissionStore.setRoles(user.roles || [])
      permissionStore.setUserInfo(user)
    }

    // 返回下一步操作
    // switch (nextStep) {
    //   case 'VERIFY_2FA':
    //     return { ok: true, next: 'verify-2fa' }
    //   case 'COMPLETED':
    //   default:
    //     return { ok: true, next: 'completed' }
    // }
    return { ok: true, next: 'completed' }
  } catch (error: any) {
    return { ok: false, message: error?.message || '驗證碼錯誤或已過期，請重試' }
  }
}

export type Verify2FAResult =
  | { ok: true }
  | { ok: false; message: string }

/**
 * 验证2FA - 每次登录时验证TOTP码
 */
export async function verify2FA(code: string): Promise<Verify2FAResult> {
  if (!/^\d{6}$/.test(code)) {
    return { ok: false, message: '請輸入6位數字驗證碼' }
  }

  try {
    const response = await api.auth['2FaVerifyCreate']({ code })
    const { accessToken, refreshToken, user } = response.data || {}

    // 验证成功后，更新token为正式token
    writeAuthSession({
      token: accessToken || '',
      refreshToken: refreshToken || '',
      twoFaVerified: true,
    })

    // 存储用户权限
    if (user) {
      const { usePermissionStore } = await import('../../store/permission')
      const permissionStore = usePermissionStore()
      permissionStore.setUserInfo(user)

    }

    return { ok: true }
  } catch (error: any) {
    return { ok: false, message: error?.message || '驗證碼錯誤或已過期，請重試' }
  }
}

export type UserInfo = ControllerSwaggerUserDTO

export async function getUserInfo(): Promise<UserInfo | null> {
  // 先检查是否有 token，没有 token 就不发请求
  const { token } = readAuthSession()
  if (!token) {
    return null
  }

  try {
    // 使用 API 实例调用获取用户信息接口
    const response = await api.auth.getAuth()
    const user = response.data

    return {
      ...user,
      email: user?.email || '',
      fullName: user?.fullName || '',
      permissions: user?.permissions || [],
      roles: user?.roles || [],
      multisigWallets: user?.multisigWallets || [],
    }
  } catch (error) {
    console.error('Failed to get user info:', error)
    return null
  }
}

/* ============================================================
 * 以下是旧的实现，已注释掉，现在使用 src/api/index.ts 中的 API 类
 * ============================================================

import { post } from '../../api/request'
import type { HttpLoginResponse } from '../../api/index'

export async function loginWithEmailPassword(email: string, password: string): Promise<LoginResult> {
  const cleanEmail = email.trim()
  if (!cleanEmail.includes('@') || password.length < 8) {
    return { ok: false, message: '電郵或密碼錯誤' }
  }

  try {
    const response = await post<HttpLoginResponse>('/auth/login', {
      email: cleanEmail,
      password,
    })

    const { accessToken, refreshToken, user } = response.data || {}
    const mustChangePassword = user?.mustChangePassword ?? false

    writeAuthSession({
      token: accessToken || '',
      refreshToken: refreshToken || '',
      email: cleanEmail,
      hasChangedPassword: !mustChangePassword,
      twoFaVerified: true,
    })

    if (mustChangePassword) {
      return { ok: true, next: 'change-password' }
    }

    return { ok: true, next: 'verify-2fa' }
  } catch (error: any) {
    return { ok: false, message: error?.message || '登入失敗，請稍後重試' }
  }
}

export async function changeFirstLoginPassword(oldPassword: string, newPassword: string, confirmPassword: string) {
  if (newPassword !== confirmPassword) return { ok: false, message: '兩次輸入的密碼不一致' } as const
  if (!validatePassword(newPassword)) return { ok: false, message: '密碼不符合要求' } as const

  try {
    await post('/auth/change-password', {
      oldPassword: oldPassword,
      newPassword: newPassword,
    })

    writeAuthSession({ hasChangedPassword: true })
    return { ok: true } as const
  } catch (error: any) {
    return { ok: false, message: error?.message || '修改密碼失敗，請稍後重試' } as const
  }
}

export async function updatePassword(currentPassword: string, newPassword: string, confirmPassword: string) {
  if (!currentPassword) return { ok: false, message: '請輸入目前密碼' } as const
  if (newPassword !== confirmPassword) return { ok: false, message: '兩次輸入的密碼不一致' } as const
  if (!validatePassword(newPassword)) return { ok: false, message: '密碼不符合要求' } as const
  if (currentPassword === newPassword) return { ok: false, message: '新密碼不能與目前密碼相同' } as const

  try {
    await post('/auth/change-password', {
      oldPassword: currentPassword,
      newPassword: newPassword,
    })

    return { ok: true } as const
  } catch (error: any) {
    return { ok: false, message: error?.message || '修改密碼失敗，請稍後重試' } as const
  }
}

export async function logout() {
  try {
    await post('/auth/logout', {})
  } catch {
  } finally {
    clearAuthSession()
    window.location.href = '/login'
  }
}

export async function getUserInfo(): Promise<UserInfo | null> {
  try {
    const response = await post<any>('/auth/me', {})
    const user = response.data
    
    return {
      email: user?.email || '',
      fullName: user?.fullName || '',
      permissions: user?.permissions || [],
      roles: user?.roles || [],
    }
  } catch (error) {
    console.error('Failed to get user info:', error)
    return null
  }
}

 * ============================================================ */

import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { i18n } from '../../i18n'

/**
 * 需要使用 tempToken 的接口路径（认证流程中的临时接口）
 */
const TEMP_TOKEN_PATHS = [
  '/auth/temp/change-password',  // 首次登录修改密码
  '/auth/2fa/setup',             // 设置2FA
  '/auth/2fa/confirm',           // 确认2FA绑定
  '/auth/2fa/verify',            // 验证2FA
]
/**
 * 不需要统一处理401错误的接口路径（这些接口的401错误应该由业务代码处理）
 */
const SKIP_401_REDIRECT_PATHS = [
  '/auth/login',  // 登录接口：401表示密码错误，不应该跳转
  'auth/2fa/verify',
  'auth/2fa/confirm',
  'auth/verify-reset-code',
  '/auth/change-password'         // 修改密码（需要验证旧密码）
]

/**
 * 清除认证信息并跳转到登录页
 */
function clearAuthAndRedirect() {
  sessionStorage.removeItem('auth:token')
  sessionStorage.removeItem('auth:tempToken')
  sessionStorage.removeItem('auth:email')
  sessionStorage.removeItem('auth:permission')

  // 避免重复跳转
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

/**
 * 请求拦截器：添加认证 token
 */
function requestInterceptor(config: InternalAxiosRequestConfig) {
  const url = config.url || ''

  // 如果已经有 Authorization 头（由 securityWorker 添加），则不重复添加
  if (config.headers['Authorization']) {
    console.log('[Request Interceptor] Authorization header already exists, skipping')
    return config
  }

  const tempToken = sessionStorage.getItem('auth:tempToken')
  const accessToken = sessionStorage.getItem('auth:token')

  console.log('[Request Interceptor] URL:', url)
  console.log('[Request Interceptor] tempToken:', tempToken ? 'exists' : 'empty')
  console.log('[Request Interceptor] accessToken:', accessToken ? 'exists' : 'empty')

  // 检查是否是需要使用 tempToken 的接口
  const needsTempToken = TEMP_TOKEN_PATHS.some(path => url.includes(path))

  if (needsTempToken) {
    if (tempToken) {
      config.headers['Authorization'] = `Bearer ${tempToken}`
      console.log('[Request Interceptor] Using tempToken for:', url)
    } else {
      console.warn('[Request Interceptor] tempToken is empty for:', url)
    }
  } else {
    // 其他接口使用 accessToken
    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`
    }
  }

  return config
}

/**
 * 请求错误拦截器
 */
function requestErrorInterceptor(error: any) {
  console.error('Request Error:', error)
  return Promise.reject(error)
}



/**
 * 响应拦截器：处理业务错误码和认证失效
 */
function responseInterceptor(response: AxiosResponse) {
  const res = response.data
  console.log('API Response:', res)

  // 处理二进制数据（blob/arraybuffer）
  const responseType = response.config?.responseType
  if (responseType === 'blob' || responseType === 'arraybuffer') {
    return response
  }

  // 处理 JSON 响应
  if (res && typeof res === 'object' && 'code' in res) {
    // 检查是否是需要跳过401统一处理的接口
    const url = response.config?.url || ''
    const shouldSkip401 = SKIP_401_REDIRECT_PATHS.some(path => url.includes(path))

    const { message } = res as any
    // 处理 401 认证失效（但登录接口除外）
    if (((res as any).code === 401 || (res as any).error === 'AUTH_TOKEN_INVALID') && !shouldSkip401) {
      console.warn('Token invalid, redirecting to login...')
      clearAuthAndRedirect()
      return Promise.reject(new Error(message || i18n.global.t('error.sessionExpired')))
    }
    // if (code === 403) {
    //   window.location.href = '/403'
    //   return Promise.reject(new Error(message || i18n.global.t('error.pageNotFoundDesc')))
    // }


    // 处理成功响应（200, 201 等）
    if (
      (res as any).code === 'OK' ||
      (res as any).code === 200 ||
      (res as any).code === '200' ||
      (res as any).code === 201 ||
      (res as any).code === '201'
    ) {
      return { ...response, data: (res as any).data }
    }

    // 处理业务错误
    const errorMsg = ('☹ ' + ((res as any).message || 'Error')).trim()
    console.error('API Business Error:', errorMsg)
    const error: any = new Error(errorMsg)
    error.message = errorMsg
    return Promise.reject(error)
  }

  return response
}

/**
 * 响应错误拦截器：处理 HTTP 错误
 */
function responseErrorInterceptor(error: any) {
  console.error('Response Error:', error)

  // 检查是否是需要跳过401统一处理的接口
  const url = error.config?.url || ''
  const shouldSkip401 = SKIP_401_REDIRECT_PATHS.some(path => url.includes(path))
  const statusCode = error.response?.status
  // 处理 HTTP 401 状态码（但登录接口除外）
  if (statusCode === 401 && !shouldSkip401) {
    console.warn('HTTP 401, redirecting to login...')
    clearAuthAndRedirect()
    return Promise.reject(new Error(i18n.global.t('error.sessionExpired')))
  }

  // if (statusCode === 403) {
  //   window.location.href = '/403'
  //   return Promise.reject(new Error(i18n.global.t('error.pageNotFoundDesc')))
  // }
  // 处理其他错误消息
  if (error.response?.data?.message) {
    const err: any = new Error(error.response.data.message)
    err.message = error.response.data.message
    return Promise.reject(err)
  }

  // 处理网络错误（无响应，如断网）
  if (!error.response) {
    return Promise.reject(new Error(i18n.global.t('error.networkError')))
  }

  return Promise.reject(error)
}

/**
 * 为 Axios 实例设置拦截器
 * @param instance Axios 实例
 */
export function setupInterceptors(instance: AxiosInstance) {
  // 请求拦截器
  instance.interceptors.request.use(
    requestInterceptor,
    requestErrorInterceptor
  )

  // 响应拦截器
  instance.interceptors.response.use(
    responseInterceptor,
    responseErrorInterceptor
  )
}

// 导出工具函数供外部使用
export { clearAuthAndRedirect, TEMP_TOKEN_PATHS }

import { Api } from '../index'
import { setupInterceptors } from './interceptors'

/**
 * 创建并配置 API 客户端实例
 *
 * - 自动设置 baseURL 和超时时间
 * - 自动配置请求/响应拦截器
 * - 处理认证 token 和错误响应
 */
export function createApiClient() {
  // 创建 API 实例
  const api = new Api({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
    timeout: 100000, // 30 秒超时
    headers: {
      'Content-Type': 'application/json',
    },
    // 配置 securityWorker，为 secure: true 的接口添加 token
    securityWorker: () => {
      const token = sessionStorage.getItem('auth:token')
      if (token) {
        return {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      }
      return {}
    },
  })

  // 设置拦截器
  setupInterceptors(api.instance)

  return api
}

/**
 * 全局 API 客户端实例
 * 在整个应用中使用同一个实例
 */
export const api = createApiClient()

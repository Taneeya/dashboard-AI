/**
 * API 客户端统一导出
 *
 * 此文件保持向后兼容，所有现有导入语句无需修改
 * 实际实现已移至 core/client.ts 和 core/interceptors.ts
 */

export { api, createApiClient } from './core/client'
export { clearAuthAndRedirect, TEMP_TOKEN_PATHS } from './core/interceptors'

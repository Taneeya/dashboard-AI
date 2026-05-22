import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = (env.VITE_PROXY_TARGET || process.env.VITE_PROXY_TARGET || '').trim()

  const proxy = proxyTarget
    ? {
        '/api/v1': {
          target: proxyTarget,
          changeOrigin: true,
          configure: (proxyServer: any) => {
            proxyServer.on('proxyReq', (_proxyReq: any, req: any) => {
              const fullUrl = new URL(req.url ?? '', proxyTarget).toString()
              console.log('[Proxy] Request:', req.method, req.url, '->', fullUrl)
            })
            proxyServer.on('proxyRes', (proxyRes: any, req: any) => {
              const fullUrl = new URL(req.url ?? '', proxyTarget).toString()
              console.log('[Proxy] Response:', proxyRes.statusCode, req.url, '->', fullUrl)
            })
            proxyServer.on('error', (err: any, req: any) => {
              const fullUrl = new URL(req.url ?? '', proxyTarget).toString()
              console.log('[Proxy] Error:', err.message, req.url, '->', fullUrl)
            })
          },
        },
      }
    : undefined

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: true,
      proxy,
    },
  }
})

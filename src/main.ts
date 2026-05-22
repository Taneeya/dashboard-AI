import { createApp } from 'vue'
import './styles/globals.css'
import App from './App.vue'
import { router } from './router'
import { i18n } from './i18n'
import { pinia } from './store'
import { vPerms, vLoading } from './directives'
import { passwordEncryptor } from './utils/crypto'

// 初始化应用
async function initApp() {
  const app = createApp(App)

  // 注册全局指令
  app.directive('perms', vPerms)
  app.directive('loading', vLoading)

  // 注册插件
  app.use(router).use(i18n).use(pinia)

  // 挂载应用
  app.mount('#app')

  // 加载公钥（非阻塞，失败时会降级到明文模式）
  try {
    await passwordEncryptor.fetchPublicKey()
    console.log('Password encryption enabled')
  } catch (error) {
    console.warn('Password encryption disabled, fallback to plaintext:', error)
  }
}

// 启动应用
initApp()

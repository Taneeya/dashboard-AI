import { createApp, type App, type Directive, type DirectiveBinding } from 'vue'
import Loading from '@/components/ui/Loading.vue'

interface LoadingElement extends HTMLElement {
  _loadingInstance?: {
    app: App
    container: HTMLElement
  }
  _originalPosition?: string
}

/**
 * v-loading 指令
 * 用于在元素上显示加载遮罩
 * 复用 Loading.vue 组件，确保样式一致
 *
 * @example
 * <div v-loading="isLoading">内容</div>
 * <div v-loading="isLoading" loading-text="加载中...">内容</div>
 * <div v-loading="isLoading" loading-size="lg">内容</div>
 */
export const vLoading: Directive<LoadingElement, boolean> = {
  mounted(el, binding) {
    if (binding.value) {
      createLoading(el, binding)
    }
  },

  updated(el, binding) {
    if (binding.value !== binding.oldValue) {
      if (binding.value) {
        createLoading(el, binding)
      } else {
        removeLoading(el)
      }
    }
  },

  unmounted(el) {
    removeLoading(el)
  },
}

/**
 * 创建 loading 遮罩
 */
function createLoading(el: LoadingElement, _binding: DirectiveBinding<boolean>) {
  // 如果已存在，先移除
  if (el._loadingInstance) {
    removeLoading(el)
  }

  // 设置父元素相对定位
  const position = window.getComputedStyle(el).position
  if (!position || position === 'static') {
    el._originalPosition = el.style.position
    el.style.position = 'relative'
  }

  // 获取自定义属性
  const loadingText = el.getAttribute('loading-text') || '加载中...'
  const loadingSize = (el.getAttribute('loading-size') as 'sm' | 'md' | 'lg') || 'md'

  // 创建容器
  const container = document.createElement('div')
  container.className = 'v-loading-container'

  // 创建 Vue 应用实例，渲染 Loading 组件
  const app = createApp(Loading, {
    text: loadingText,
    size: loadingSize,
    overlay: true,
    blur: true,
  })

  // 挂载到容器
  app.mount(container)

  // 添加到 DOM
  el.appendChild(container)

  // 保存实例引用
  el._loadingInstance = {
    app,
    container,
  }
}

/**
 * 移除 loading 遮罩
 */
function removeLoading(el: LoadingElement) {
  const instance = el._loadingInstance
  if (instance) {
    // 卸载 Vue 应用
    instance.app.unmount()

    // 移除容器
    if (instance.container.parentNode) {
      instance.container.parentNode.removeChild(instance.container)
    }

    // 恢复原始 position
    if (el._originalPosition !== undefined) {
      el.style.position = el._originalPosition
      el._originalPosition = undefined
    }

    // 清除引用
    el._loadingInstance = undefined
  }
}

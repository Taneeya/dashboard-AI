import { ref } from 'vue'

/**
 * 使用传统方法复制文本（作为 fallback）
 */
function legacyCopy(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.left = '-9999px'
  textarea.style.top = '-9999px'
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()

  let success = false
  try {
    success = document.execCommand('copy')
  } catch {
    success = false
  }

  document.body.removeChild(textarea)
  return success
}

export function useClipboard(timeoutMs = 2000) {
  const copied = ref(false)

  async function copy(text: string) {
    if (!text) return false

    let success = false

    // 优先使用现代 Clipboard API
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text)
        success = true
      } catch {
        // Clipboard API 失败，尝试 fallback
        success = legacyCopy(text)
      }
    } else {
      // 不支持 Clipboard API 或非安全上下文，使用 fallback
      success = legacyCopy(text)
    }

    if (success) {
      copied.value = true
      window.setTimeout(() => {
        copied.value = false
      }, timeoutMs)
    }

    return success
  }

  return { copied, copy }
}

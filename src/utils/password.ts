import { toast } from '../composables/useToast'
import { i18n } from '../i18n'

/**
 * 限制只允许输入字母、数字、特殊字符（ASCII可打印字符）
 * @param value 输入的值
 * @param showToast 是否显示提示
 * @returns 过滤后的值
 */
export function filterPasswordInput(value: string, showToast = false): string {
  // 只保留ASCII可打印字符（33-126），包括字母、数字、特殊字符，排除空格及其他字符
  const filtered = value.replace(/[^\x21-\x7E]/g, '')

  // 如果需要显示提示且过滤后的值与原值不同，说明包含非法字符
  if (showToast && filtered !== value) {
    toast({
      message: String(i18n.global.t('auth.updatePassword.errorInvalidChars')),
      type: 'warning',
    })
  }

  return filtered
}

/**
 * 处理密码输入框的粘贴事件
 * @param event 粘贴事件
 */
export function handlePasswordPaste(event: ClipboardEvent) {
  const pastedText = event.clipboardData?.getData('text') || ''
  const filtered = filterPasswordInput(pastedText, false)

  // 如果粘贴的文本包含非法字符，显示提示（但允许粘贴）
  if (filtered !== pastedText) {
    // 延迟显示提示，确保粘贴操作已完成
    setTimeout(() => {
      toast({
        message: String(i18n.global.t('auth.updatePassword.errorInvalidChars')),
        type: 'warning',
      })
    }, 0)
  }

  // 允许正常粘贴
}

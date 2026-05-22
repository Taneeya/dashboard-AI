import { i18n } from '../../i18n'

/**
 * 密码允许的字符正则表达式
 * 只允许：大小写字母、数字、特殊字符 !@#$%^&*()_+-=[]{}|;:'",.<>?/`~\
 */
export const PASSWORD_VALID_CHARS_REGEX = /^[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{}|;:'",.<>?/`~\\]*$/

/**
 * 检查密码是否包含非法字符
 * @param password 待检查的密码
 * @returns true 表示包含非法字符，false 表示不包含
 */
export function hasInvalidChars(password: string): boolean {
  return password.length > 0 && !PASSWORD_VALID_CHARS_REGEX.test(password)
}

export function validatePassword(password: string): boolean {
  const hasLetter = /[a-zA-Z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasMinLength = password.length >= 8
  const hasOnlyValidChars = /^[\x21-\x7E]+$/.test(password)
  return hasLetter && hasNumber && hasMinLength && hasOnlyValidChars
}

export function passwordRequirements(password: string) {
  const t = i18n.global.t
  const hasLetter = /[a-zA-Z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasMinLength = password.length >= 8 && password.length <= 32
  // 修复：空密码时不应该显示为通过
  // const hasOnlyValidChars = password.length > 0 && /^[\x21-\x7E]+$/.test(password)

  return [
    { text: String(t('password.reqMinLength')), met: hasMinLength },
    { text: String(t('password.reqLetter')), met: hasLetter },
    { text: String(t('password.reqNumber')), met: hasNumber },
    // { text: String(t('password.reqValidChars')), met: hasOnlyValidChars },
  ]
}

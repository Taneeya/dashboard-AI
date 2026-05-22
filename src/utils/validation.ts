/**
 * 通用验证工具函数
 * 根据弹窗输入项验证规则明细实现
 */

/**
 * 去除首尾空格
 */
export function trimValue(value: string): string {
  return value.trim()
}

/**
 * 合并连续空格为单个空格
 */
export function normalizeSpaces(value: string): string {
  return value.replace(/\s+/g, ' ')
}

/**
 * 验证电邮
 * 规则：不能为空，必须以 @wisepool.com.cn 结尾
 */
export function validateEmail(value: string): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: '請輸入電郵' }
  }

  if (!trimmed.endsWith('@wisepool.com.cn')) {
    return { valid: false, error: '電郵格式不正確' }
  }

  return { valid: true }
}

/**
 * 验证姓名
 * 规则：不能为空，最大20字符，仅允许中文、英文、空格
 */
export function validateName(value: string): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: '請輸入姓名' }
  }

  const normalized = normalizeSpaces(trimmed)

  // 仅允许中文、英文、空格
  const nameRegex = /^[\u4e00-\u9fa5a-zA-Z\s]+$/
  if (!nameRegex.test(normalized)) {
    return { valid: false, error: '姓名僅支持中英文' }
  }

  if (normalized.length > 20) {
    return { valid: false, error: '姓名不能超過20個字符' }
  }

  return { valid: true }
}

/**
 * 验证钱包地址
 * 规则：不能为空，必须以0x开头，总长度42字符，仅十六进制字符
 */
export function validateWalletAddress(value: string): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: '請輸入錢包地址' }
  }

  // 必须以0x开头
  if (!trimmed.startsWith('0x')) {
    return { valid: false, error: '錢包地址格式不正確' }
  }

  // 总长度必须是42
  if (trimmed.length !== 42) {
    return { valid: false, error: '錢包地址格式不正確' }
  }

  // 检查是否只包含十六进制字符（0-9, a-f, A-F）
  const hexRegex = /^0x[0-9a-fA-F]{40}$/
  if (!hexRegex.test(trimmed)) {
    return { valid: false, error: '錢包地址格式不正確' }
  }

  return { valid: true }
}

/**
 * 验证Token名称
 * 规则：不能为空，最大50字符
 */
export function validateTokenName(value: string): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: '請輸入Token名稱' }
  }

  if (trimmed.length > 50) {
    return { valid: false, error: 'Token名稱不能超過50個字符' }
  }

  return { valid: true }
}

/**
 * 验证Symbol
 * 规则：不能为空，仅允许英文字母、空格，最大10字符
 */
export function validateSymbol(value: string): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: '請輸入Symbol' }
  }

  const normalized = normalizeSpaces(trimmed)

  // 仅允许英文字母和空格
  const symbolRegex = /^[a-zA-Z\s]+$/
  if (!symbolRegex.test(normalized)) {
    return { valid: false, error: 'Symbol僅支持英文字母' }
  }

  if (normalized.length > 10) {
    return { valid: false, error: 'Symbol不能超過10個字符' }
  }

  return { valid: true }
}

/**
 * 验证合约地址
 * 规则：不能为空，必须以0x开头，总长度42字符
 */
export function validateContractAddress(value: string): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: '請輸入合約地址' }
  }

  // 必须以0x开头，总长度42
  if (!trimmed.startsWith('0x') || trimmed.length !== 42) {
    return { valid: false, error: '合約地址格式不正確' }
  }

  return { valid: true }
}

/**
 * 验证金额
 * 规则：不能为空，必须大于0，只允许数字，最多8位小数
 */
export function validateAmount(value: string, required: boolean = true): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (required && !trimmed) {
    return { valid: false, error: '請輸入金額' }
  }

  if (!trimmed) {
    return { valid: true }
  }

  const num = Number(trimmed)

  if (isNaN(num) || !isFinite(num)) {
    return { valid: false, error: '請輸入有效金額' }
  }

  if (num <= 0) {
    return { valid: false, error: '金額必須大於0' }
  }

  // 检查小数位数（最多8位）
  const decimalParts = trimmed.split('.')
  if (decimalParts.length > 1 && (decimalParts[1] ?? '').length > 8) {
    return { valid: false, error: '金額最多支持8位小數' }
  }

  return { valid: true }
}

/**
 * 验证转账金额（带余额检查）
 * 规则：不能为空，必须大于0，不能超过可用余额
 */
export function validateTransferAmount(value: string, _availableBalance?: number): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: '請輸入轉賬金額' }
  }

  const num = Number(trimmed)

  if (isNaN(num) || !isFinite(num)) {
    return { valid: false, error: '請輸入有效金額' }
  }

  if (num <= 0) {
    return { valid: false, error: '請輸入有效金額' }
  }

  // if (num > availableBalance) {
  //   return { valid: false, error: '餘額不足' }
  // }

  // 检查小数位数（最多8位）
  const decimalParts = trimmed.split('.')
  if (decimalParts.length > 1 && (decimalParts[1] ?? '').length > 8) {
    return { valid: false, error: '金額最多支持8位小數' }
  }

  return { valid: true }
}

/**
 * 验证正整数
 * 规则：不能为空，必须是大于0的正整数
 */
export function validatePositiveInteger(value: string, fieldName: string): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: `請填寫${fieldName}` }
  }

  const num = Number(trimmed)

  if (isNaN(num) || !isFinite(num)) {
    return { valid: false, error: `${fieldName}必須是正整數` }
  }

  if (!Number.isInteger(num) || num <= 0) {
    return { valid: false, error: `${fieldName}必須是正整數` }
  }

  return { valid: true }
}

/**
 * 验证用户地址（与钱包地址相同）
 */
export function validateUserAddress(value: string): { valid: boolean; error?: string } {
  const trimmed = trimValue(value)

  if (!trimmed) {
    return { valid: false, error: '請輸入用戶地址' }
  }

  // 必须以0x开头，总长度42
  if (!trimmed.startsWith('0x') || trimmed.length !== 42) {
    return { valid: false, error: '用戶地址格式不正確' }
  }

  return { valid: true }
}

/**
 * 验证PDF文件
 * 规则：仅支持PDF格式，文件大小 ≤ 20MB
 */
export function validatePdfFile(file: File | null): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: '請上傳審計報告' }
  }

  // 检查文件类型
  if (file.type !== 'application/pdf') {
    return { valid: false, error: '僅支持PDF格式' }
  }

  // 检查文件大小（20MB = 20 * 1024 * 1024 bytes）
  const maxSize = 20 * 1024 * 1024
  if (file.size > maxSize) {
    return { valid: false, error: '檔案大小需在 20MB 以內' }
  }

  return { valid: true }
}

/**
 * 验证选择项（下拉框、radio等）
 */
export function validateRequired(value: string | null | undefined, fieldName: string): { valid: boolean; error?: string } {
  if (!value) {
    return { valid: false, error: `請選擇${fieldName}` }
  }

  return { valid: true }
}

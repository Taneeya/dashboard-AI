export function formatNumber(num: number | string, decimals?: number) {
  const str = String(num)
  const dotIndex = str.indexOf('.')

  let integerPart: string
  let decimalPart: string

  const maxDecimals = decimals ?? 2

  if (dotIndex === -1) {
    // 没有小数点
    integerPart = str
    decimalPart = ''
  }
  else {
    // 有小数点，截取整数部分和小数部分
    integerPart = str.slice(0, dotIndex)
    decimalPart = str.slice(dotIndex + 1, dotIndex + 1 + maxDecimals)
  }

  // 对整数部分添加千分位分隔符
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  // 组合结果（如果小数部分是 00 或为空则不显示）
  const shouldShowDecimals = decimalPart && decimalPart !== '0'.repeat(decimalPart.length)
  return shouldShowDecimals ? `${formattedInteger}.${decimalPart}` : formattedInteger
}

export function formatCurrencyUSD(num: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num)
}

export function formatAddressShort(address?: string) {
  if (!address) return ''
  if (address.length <= 12) return address
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

/**
 * 格式化日期时间为香港格式
 * @param date 日期字符串或时间戳
 * @returns 格式化后的日期时间字符串 (YYYY-MM-DD HH:mm:ss)
 */
export function formatDateTimeHK(date: string | number | Date): string {
  if (!date) return '-'

  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date

  if (Number.isNaN(d.getTime())) return '-'

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

/**
 * 格式化日期为香港格式
 * @param date 日期字符串或时间戳
 * @returns 格式化后的日期字符串 (YYYY-MM-DD)
 */
export function formatDateHK(date: string | number | Date): string {
  if (!date) return '-'

  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date

  if (Number.isNaN(d.getTime())) return '-'

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

/**
 * 地址缩短（别名）
 */
export const shortenAddress = formatAddressShort

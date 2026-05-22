import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Date formatting helpers (match existing app behavior)
export function formatDateHK(dateStr: string): string {
  if (!dateStr) return ''
  const normalized = dateStr.includes(' ') && !dateStr.includes('T') ? dateStr.replace(' ', 'T') : dateStr
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return dateStr

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()

  return `${day}/${month}/${year}`
}

export function formatDateTimeHK(dateStr: string): string {
  if (!dateStr) return ''
  const normalized = dateStr.includes(' ') && !dateStr.includes('T') ? dateStr.replace(' ', 'T') : dateStr
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return dateStr

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${day}/${month}/${year} ${hours}:${minutes}`
}

export function formatTimeShort(dateStr: string): string {
  if (!dateStr) return ''
  const normalized = dateStr.includes(' ') && !dateStr.includes('T') ? dateStr.replace(' ', 'T') : dateStr
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return dateStr

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${day}/${month} ${hours}:${minutes}`
}

/**
 * 格式化地址/长字符串为缩略形式
 * @param address 完整地址字符串
 * @param prefixLength 前缀长度，默认 6
 * @param suffixLength 后缀长度，默认 4
 * @returns 格式化后的字符串，如 "0x1234...5678"
 *
 * @example
 * formatAddress('0x1234567890abcdef') // "0x1234...cdef"
 * formatAddress('0x1234567890abcdef', 8, 6) // "0x123456...abcdef"
 */
export function formatAddress(
  address?: string,
  prefixLength = 6,
  suffixLength = 4
): string {
  if (!address) return '-'
  if (address.length <= prefixLength + suffixLength) return address

  const prefix = address.slice(0, prefixLength)
  const suffix = address.slice(-suffixLength)

  return `${prefix}...${suffix}`
}

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastOptions {
  message: string
  type?: ToastType
  duration?: number
}

export function toast(options: string | ToastOptions) {
  if (typeof window === 'undefined') return

  const detail = typeof options === 'string'
    ? { message: options, type: 'success' as ToastType, duration: 3000 }
    : {
        message: options.message,
        type: options.type || 'success',
        duration: options.duration || 3000
      }

  window.dispatchEvent(new CustomEvent('app:toast', { detail }))
}

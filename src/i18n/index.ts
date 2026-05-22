import { createI18n } from 'vue-i18n'
import en from './locales/en'
import zhCN from './locales/zh-CN'
import zhHK from './locales/zh-HK'

export type AppLocale = 'zh-HK' | 'zh-CN' | 'en'

export const supportedLocales: { locale: AppLocale; label: string }[] = [
  { locale: 'zh-HK', label: '繁體中文' },
  { locale: 'zh-CN', label: '简体中文' },
  { locale: 'en', label: 'English' },
]

const storageKey = 'app:locale'

export function getInitialLocale(): AppLocale {
  if (typeof window === 'undefined') return 'zh-HK'
  const saved = window.localStorage.getItem(storageKey)
  if (saved === 'zh-HK' || saved === 'zh-CN' || saved === 'en') return saved
  return 'zh-HK'
}

export function setLocale(locale: AppLocale) {
  i18n.global.locale.value = locale
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(storageKey, locale)
    document.documentElement.lang = locale
  }
}

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: getInitialLocale(),
  fallbackLocale: 'zh-HK',
  messages: {
    'zh-HK': zhHK,
    'zh-CN': zhCN,
    en,
  },
})

if (typeof window !== 'undefined') {
  document.documentElement.lang = i18n.global.locale.value as string
}

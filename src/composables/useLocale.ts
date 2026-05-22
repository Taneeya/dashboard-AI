import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { setLocale, supportedLocales } from '@/i18n'
import type { AppLocale } from '@/i18n'

/**
 * 语言切换 Composable
 */
export function useLocale() {
  const { locale } = useI18n()

  /**
   * 当前语言
   */
  const currentLocale = computed(() => locale.value as AppLocale)

  /**
   * 支持的语言列表
   */
  const locales = supportedLocales

  /**
   * 切换语言
   * 会自动更新 document.documentElement.lang，影响日期输入框等原生控件的显示格式
   */
  function changeLocale(newLocale: AppLocale) {
    setLocale(newLocale)
  }

  return {
    currentLocale,
    locales,
    changeLocale,
  }
}

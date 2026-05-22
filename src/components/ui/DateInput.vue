<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { Calendar } from 'lucide-vue-next'

interface Props {
  modelValue?: string // yyyy-mm-dd 格式
  disabled?: boolean
  min?: string // yyyy-mm-dd
  max?: string // yyyy-mm-dd
  noBorder?: boolean // 无边框模式（用于嵌入其他组件）
  noCalendar?: boolean // 隐藏日历按钮
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: 'yyyy/mm/dd',
  disabled: false,
  noBorder: false,
  noCalendar: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string],
  'change': [value: string],
}>()

// 分段值
const year = ref('')
const month = ref('')
const day = ref('')

// 日历
const calendarDate = ref('')

// refs
const yearInput = ref<HTMLInputElement>()
const monthInput = ref<HTMLInputElement>()
const dayInput = ref<HTMLInputElement>()

// 解析 modelValue
watch(() => props.modelValue, (value) => {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-')
    year.value = y || ''
    month.value = m || ''
    day.value = d || ''
  } else if (!value) {
    year.value = ''
    month.value = ''
    day.value = ''
  }
}, { immediate: true })

// 组合成完整日期
const fullDate = computed(() => {
  if (!year.value || !month.value || !day.value) return ''

  const y = year.value.padStart(4, '0')
  const m = month.value.padStart(2, '0')
  const d = day.value.padStart(2, '0')

  // 验证日期有效性
  if (!isValidDate(Number(y), Number(m), Number(d))) return ''

  return `${y}-${m}-${d}`
})

// 发送更新
watch(fullDate, (value) => {
  emit('update:modelValue', value)
  emit('change', value)
})

// 验证日期有效性
function isValidDate(y: number, m: number, d: number): boolean {
  if (y < 1900 || y > 2100) return false
  if (m < 1 || m > 12) return false

  const daysInMonth = new Date(y, m, 0).getDate()
  if (d < 1 || d > daysInMonth) return false

  return true
}

// 获取当月天数
function getDaysInMonth(y: number, m: number): number {
  return new Date(y, m, 0).getDate()
}

// 年份输入处理
function handleYearInput(e: Event) {
  const target = e.target as HTMLInputElement
  let value = target.value.replace(/\D/g, '') // 只保留数字

  if (value.length > 4) {
    value = value.slice(0, 4)
  }

  year.value = value
  target.value = value

  // 自动跳转到月份
  if (value.length === 4) {
    monthInput.value?.focus()
    monthInput.value?.select()
  }
}

// 月份输入处理
function handleMonthInput(e: Event) {
  const target = e.target as HTMLInputElement
  let value = target.value.replace(/\D/g, '')

  if (value.length > 2) {
    value = value.slice(0, 2)
  }

  // 自动补零和跳转
  if (value.length === 2) {
    const num = Number(value)
    if (num > 12) {
      value = '12'
    }
    month.value = value
    target.value = value
    dayInput.value?.focus()
    dayInput.value?.select()
  } else if (value.length === 1) {
    const num = Number(value)
    if (num > 1) {
      // 输入 2-9，自动补零并跳转
      value = `0${value}`
      month.value = value
      target.value = value
      dayInput.value?.focus()
      dayInput.value?.select()
    } else {
      month.value = value
      target.value = value
    }
  } else {
    month.value = value
    target.value = value
  }
}

// 日期输入处理
function handleDayInput(e: Event) {
  const target = e.target as HTMLInputElement
  let value = target.value.replace(/\D/g, '')

  if (value.length > 2) {
    value = value.slice(0, 2)
  }

  // 获取当月最大天数
  const maxDays = year.value && month.value
    ? getDaysInMonth(Number(year.value), Number(month.value))
    : 31

  // 自动补零
  if (value.length === 2) {
    const num = Number(value)
    if (num > maxDays) {
      value = String(maxDays).padStart(2, '0')
    }
    day.value = value
    target.value = value
  } else if (value.length === 1) {
    const num = Number(value)
    if (num > 3) {
      // 输入 4-9，自动补零
      value = `0${value}`
      day.value = value
      target.value = value
    } else {
      day.value = value
      target.value = value
    }
  } else {
    day.value = value
    target.value = value
  }
}

// 键盘事件处理
function handleKeydown(e: KeyboardEvent, field: 'year' | 'month' | 'day') {
  const target = e.target as HTMLInputElement

  // 上下箭头调整数值
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault()
    adjustValue(field, e.key === 'ArrowUp' ? 1 : -1)
    return
  }

  // 左右箭头切换字段
  if (e.key === 'ArrowLeft') {
    const cursorPos = target.selectionStart || 0
    if (cursorPos === 0) {
      e.preventDefault()
      if (field === 'month') {
        yearInput.value?.focus()
        yearInput.value?.setSelectionRange(year.value.length, year.value.length)
      } else if (field === 'day') {
        monthInput.value?.focus()
        monthInput.value?.setSelectionRange(month.value.length, month.value.length)
      }
    }
    return
  }

  if (e.key === 'ArrowRight') {
    const cursorPos = target.selectionStart || 0
    const length = target.value.length
    if (cursorPos === length) {
      e.preventDefault()
      if (field === 'year') {
        monthInput.value?.focus()
        monthInput.value?.setSelectionRange(0, 0)
      } else if (field === 'month') {
        dayInput.value?.focus()
        dayInput.value?.setSelectionRange(0, 0)
      }
    }
    return
  }

  // Tab 键（默认行为已经处理了前进，我们只需要处理 Shift+Tab 后退）
  if (e.key === 'Tab' && !e.shiftKey) {
    // 自动补零
    if (field === 'month' && month.value.length === 1) {
      month.value = `0${month.value}`
    }
    if (field === 'day' && day.value.length === 1) {
      day.value = `0${day.value}`
    }
  }

  // Backspace 处理
  if (e.key === 'Backspace') {
    const cursorPos = target.selectionStart || 0
    if (cursorPos === 0 && target.value.length === 0) {
      e.preventDefault()
      if (field === 'month') {
        yearInput.value?.focus()
        const len = year.value.length
        yearInput.value?.setSelectionRange(len, len)
      } else if (field === 'day') {
        monthInput.value?.focus()
        const len = month.value.length
        monthInput.value?.setSelectionRange(len, len)
      }
    }
  }
}

// 调整数值
function adjustValue(field: 'year' | 'month' | 'day', delta: number) {
  if (field === 'year') {
    const current = Number(year.value) || new Date().getFullYear()
    const newValue = current + delta
    if (newValue >= 1900 && newValue <= 2100) {
      year.value = String(newValue)
    }
  } else if (field === 'month') {
    let current = Number(month.value) || 1
    current += delta
    if (current < 1) current = 12
    if (current > 12) current = 1
    month.value = String(current).padStart(2, '0')
  } else if (field === 'day') {
    const maxDays = year.value && month.value
      ? getDaysInMonth(Number(year.value), Number(month.value))
      : 31
    let current = Number(day.value) || 1
    current += delta
    if (current < 1) current = maxDays
    if (current > maxDays) current = 1
    day.value = String(current).padStart(2, '0')
  }
}

// 点击输入框自动选中
function handleFocus(e: Event) {
  const target = e.target as HTMLInputElement
  nextTick(() => {
    target.select()
  })
}

// 日历相关
const datePickerInput = ref<HTMLInputElement>()

function toggleCalendar() {
  if (props.disabled) return

  // 设置日历初始日期（如果为空则不设置默认值，让用户可以点击"今天"）
  calendarDate.value = fullDate.value || ''

  // 直接触发隐藏的日期选择器
  nextTick(() => {
    datePickerInput.value?.showPicker?.()
  })
}

function handleCalendarChange(e: Event) {
  const target = e.target as HTMLInputElement
  const value = target.value

  if (value) {
    // 有值时更新
    emit('update:modelValue', value)
  } else {
    // 清除时也要清空输入框
    clearDate()
  }
}

// 清空日期
function clearDate() {
  year.value = ''
  month.value = ''
  day.value = ''
  emit('update:modelValue', '')
}

// 获取显示值
const displayYear = computed(() => year.value || '年')
const displayMonth = computed(() => month.value || '月')
const displayDay = computed(() => day.value || '日')

// 是否为占位符状态
const isPlaceholder = computed(() => !year.value && !month.value && !day.value)
</script>

<template>
  <div class="relative inline-flex items-center rounded-md bg-white w-full px-2"
       :class="[noBorder ? '' : 'border border-slate-300 focus-within:ring-1 focus-within:ring-[var(--primary)] focus-within:border-[var(--primary)]',
      ]">
    <!-- 分段输入 -->
    <div class="flex items-center gap-0.5 transition-all flex-1"
         :class="[

          { 'opacity-50 cursor-not-allowed': disabled },
          { 'text-slate-400': isPlaceholder }
        ]">
      <!-- 年 -->
      <input ref="yearInput"
             :value="displayYear"
             type="text"
             inputmode="numeric"
             placeholder="年"
             maxlength="4"
             class="w-9 text-sm text-center bg-transparent border-0 outline-none p-0"
             :class="{ 'text-slate-400': !year }"
             :disabled="disabled"
             @input="handleYearInput"
             @keydown="(e) => handleKeydown(e, 'year')"
             @focus="handleFocus" />
      <span class="text-slate-400">/</span>

      <!-- 月 -->
      <input ref="monthInput"
             :value="displayMonth"
             type="text"
             inputmode="numeric"
             placeholder="mm"
             maxlength="2"
             class="w-5 text-sm text-center bg-transparent border-0 outline-none p-0"
             :class="{ 'text-slate-400': !month }"
             :disabled="disabled"
             @input="handleMonthInput"
             @keydown="(e) => handleKeydown(e, 'month')"
             @focus="handleFocus" />
      <span class="text-slate-400">/</span>

      <!-- 日 -->
      <input ref="dayInput"
             :value="displayDay"
             type="text"
             inputmode="numeric"
             placeholder="dd"
             maxlength="2"
             class="w-5 text-sm text-center bg-transparent border-0 outline-none p-0"
             :class="{ 'text-slate-400': !day }"
             :disabled="disabled"
             @input="handleDayInput"
             @keydown="(e) => handleKeydown(e, 'day')"
             @focus="handleFocus" />
    </div>

    <!-- 日历按钮 -->
    <button v-if="!noCalendar"
            type="button"
            class=" px-2 hover:bg-slate-50 transition-colors"
            :class="{ 'opacity-50 cursor-not-allowed': disabled }"
            :disabled="disabled"
            @click="toggleCalendar">
      <Calendar class="w-4 h-4 text-slate-500" />
    </button>

    <!-- 隐藏的日期选择器 -->
    <input v-if="!noCalendar"
           ref="datePickerInput"
           type="date"
           :value="calendarDate"
           :min="min"
           :max="max"
           class="absolute opacity-0 pointer-events-none"
           tabindex="-1"
           @input="handleCalendarChange"
           @change="handleCalendarChange" />
  </div>
</template>

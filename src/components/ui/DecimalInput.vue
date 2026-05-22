<script setup lang="ts">

interface Props {
  placeholder?: string
  disabled?: boolean
  error?: boolean // 是否显示错误状态
  step?: number
  min?: number | string
  max?: number | string
  maxlength?: number
  decimals?: number // 最大小数位数
  class?: string | string[]
  dataId?: string // 用于在父组件中识别是哪个输入框
}
const modelValue = defineModel<number | string>('modelValue')

const props = withDefaults(defineProps<Props>(), {
  step: 0.000000001,
  decimals: 8,
})

const emit = defineEmits<{
  change: [value: number, dataId?: string]
  blur: [dataId?: string]
}>()

// 将数字转为不含科学计数法的字符串，并去除多余末尾零
function toDecimalString(num: number, maxDecimals: number): string {
  if (Number.isInteger(num)) return String(num)
  const fixed = num.toFixed(maxDecimals)
  return fixed.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '')
}

// 将可能包含千位分隔符的字符串转换为数字
function parseNumberValue(value: number | string | undefined): number {
  if (value === undefined) return NaN
  if (typeof value === 'number') return value
  // 移除千位分隔符（逗号）后转换为数字
  return Number(String(value).replace(/,/g, ''))
}

// 校验是否是有效的数字格式（允许输入过程中的临时状态，如 "0." 或 "0.0"）
function isValidNumberInput(value: string): boolean {
  if (value === '' || value === '-') return true
  // 允许数字、小数点、负号
  if (!/^-?\d*\.?\d*$/.test(value)) return false

  // 检查小数位数是否超过限制
  const parts = value.split('.')
  if (parts.length === 2) {
    const decimalPart = parts[1]
    if (decimalPart && decimalPart.length > props.decimals) {
      return false
    }
  }

  return true
}

function handleInput(e: Event) {
  const target = e.target as HTMLInputElement
  const value = target.value

  // 检查长度限制
  if (props.maxlength && value.length > props.maxlength) {
    // 超过最大长度，恢复到上一个值
    target.value = String(modelValue.value || '')
    return
  }

  // 只校验格式，不转换
  if (!isValidNumberInput(value)) {
    // 如果不是有效格式，恢复到上一个值
    target.value = String(modelValue.value || '')
    return
  }

  // 保持字符串形式，不转换
  modelValue.value = value

  // 如果是完整的有效数字，才 emit change
  if (value !== '' && value !== '-' && !value.endsWith('.')) {
    const parsed = Number(value)
    if (!isNaN(parsed)) {
      emit('change', parsed, props.dataId)
    }
  }
}

function handleBlur() {
  const value = String(modelValue.value || '')

  // 如果是空，不做处理
  if (value === '') {
    emit('blur', props.dataId)
    return
  }

  let finalValue = value

  // blur 时处理不完整的数字输入（如 "0." 或 "-"）
  if (value === '-' || value.endsWith('.')) {
    finalValue = String(Number(value) || 0)
  }

  // 检查并修正到范围内
  let numValue = Number(finalValue)

  // 处理 Infinity 情况（超长数字会转换为 Infinity）
  if (!isFinite(numValue)) {
    if (numValue === Infinity && props.max !== undefined) {
      numValue = parseNumberValue(props.max)
    } else if (numValue === -Infinity && props.min !== undefined) {
      numValue = parseNumberValue(props.min)
    } else {
      numValue = 0
    }
  }

  if (!isNaN(numValue)) {
    let clampedValue = numValue

    // 使用 Math.max/min 限制数值范围
    if (props.min !== undefined) {
      const minValue = parseNumberValue(props.min)
      if (!isNaN(minValue) && isFinite(minValue)) {
        clampedValue = Math.max(minValue, clampedValue)
      }
    }
    if (props.max !== undefined) {
      const maxValue = parseNumberValue(props.max)
      if (!isNaN(maxValue) && isFinite(maxValue)) {
        clampedValue = Math.min(maxValue, clampedValue)
      }
    }

    
    // 始终更新为规范化的数值（modelValue 保持字符串格式，change 事件传递数字）
    modelValue.value = toDecimalString(clampedValue, props.decimals)
    
    emit('change', clampedValue, props.dataId)
  }

  emit('blur', props.dataId)
}
</script>

<template>
  <input :value="modelValue"
         :step="props.step"
         :min="props.min"
         :max="props.max"
         :maxlength="props.maxlength"
         :placeholder="props.placeholder"
         :disabled="props.disabled"
         :class="[
          'w-full h-10 px-3 py-2 text-sm rounded-lg border bg-white',
          'focus:outline-none',
          'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
          'transition-colors',
          props.error
            ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
            : 'border-slate-200 focus:ring-blue-500 focus:border-blue-500',
          ...(Array.isArray(props.class) ? props.class : [props.class]),
        ]"
         @input="handleInput"
         @blur="handleBlur" />
</template>

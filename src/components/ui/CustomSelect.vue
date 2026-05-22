<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { Check, ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface Option {
  label: string
  value: string
  description?: string // 描述文本（如钱包地址）
  address?: string // 兼容旧的 address 字段（会映射到 description）
}

interface OptionGroup {
  label: string
  options: Option[]
}

const props = withDefaults(
  defineProps<{
    options?: Option[] // 不分组的选项列表
    groups?: OptionGroup[] // 分组的选项列表
    placeholder?: string
    class?: string
    disabled?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    placeholder: '请选择',
    disabled: false,
    size: 'md',
  },
)

// 使用 defineModel 替代 v-model 的 props + emit
const modelValue = defineModel<string>('modelValue')

// 定义 emit 事件
const emit = defineEmits<{
  blur: []
}>()

// 状态
const isOpen = ref(false)
const selectRef = ref<HTMLDivElement | null>(null)
const dropdownRef = ref<HTMLDivElement | null>(null)

// 下拉框位置
const dropdownPosition = ref({
  top: 0,
  left: 0,
  width: 0,
})

// 将所有选项扁平化（用于查找选中项）
const flattenedOptions = computed(() => {
  if (props.groups && props.groups.length > 0) {
    // 从分组中提取所有选项
    return props.groups.flatMap(group => group.options)
  }
  // 使用不分组的选项
  return props.options || []
})

// 计算属性：查找选中的选项
const selectedOption = computed(() => {
  return flattenedOptions.value.find(opt => opt.value === modelValue.value)
})

// 计算属性：是否使用分组模式
const hasGroups = computed(() => {
  return props.groups && props.groups.length > 0
})

// 计算下拉框位置
function updateDropdownPosition() {
  if (!selectRef.value) return

  const rect = selectRef.value.getBoundingClientRect()
  dropdownPosition.value = {
    top: rect.bottom + window.scrollY + 8, // 8px 间距
    left: rect.left + window.scrollX,
    width: rect.width,
  }
}

// 方法
function toggleDropdown() {
  if (!props.disabled) {
    isOpen.value = !isOpen.value
  }
}

function selectOption(option: Option) {
  modelValue.value = option.value
  isOpen.value = false
  emit('blur') // 选择后触发 blur 事件
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node

  // 检查是否点击在选择框或下拉列表内
  if (
    selectRef.value && !selectRef.value.contains(target) &&
    dropdownRef.value && !dropdownRef.value.contains(target)
  ) {
    if (isOpen.value) {
      isOpen.value = false
      emit('blur') // 点击外部关闭时也触发 blur
    }
  }
}

// 监听 isOpen 变化，更新位置
watch(isOpen, (newValue) => {
  if (newValue) {
    nextTick(() => {
      updateDropdownPosition()
    })
  }
})

// 生命周期
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('scroll', updateDropdownPosition, true)
  window.addEventListener('resize', updateDropdownPosition)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('scroll', updateDropdownPosition, true)
  window.removeEventListener('resize', updateDropdownPosition)
})
</script>

<template>
  <div ref="selectRef"
       class="relative w-full"
       :class="props.class">
    <!-- 选择框 -->
    <button type="button"
            :disabled="props.disabled"
            :class="cn(
              'w-full px-4 flex items-center justify-between',
              selectedOption && (selectedOption.description || selectedOption.address) ? 'py-2.5' : props.size === 'sm' ? 'h-9' : 'h-10',
              'bg-white border border-slate-200 rounded-lg',
              'text-sm text-left',
              'transition-all duration-200',
              isOpen && 'border-blue-500 ring-2 ring-blue-100',
              !isOpen && 'hover:border-slate-300',
              props.disabled && 'opacity-50 cursor-not-allowed',
            )"
            @click="toggleDropdown">
      <!-- 已选择的内容 -->
      <div v-if="selectedOption"
           class="flex-1 min-w-0">
        <div class="font-medium text-slate-900">{{ selectedOption.label }}</div>
        <div v-if="selectedOption?.description || selectedOption?.address"
             class="text-xs text-slate-500 truncate mt-0.5">
          {{ selectedOption?.description || selectedOption?.address }}
        </div>
      </div>

      <!-- 占位符 -->
      <div v-else
           class="flex-1 text-slate-400">
        {{ props.placeholder }}
      </div>

      <!-- 下拉图标 -->
      <ChevronDown :class="cn(
        'w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0 ml-2',
        isOpen && 'rotate-180',
      )" />
    </button>
  </div>

  <!-- 下拉列表 - 使用 Teleport 渲染到 body -->
  <Teleport to="body">
    <Transition enter-active-class="transition duration-200 ease-out"
                enter-from-class="opacity-0 translate-y-[-8px]"
                enter-to-class="opacity-100 translate-y-0"
                leave-active-class="transition duration-150 ease-in"
                leave-from-class="opacity-100 translate-y-0"
                leave-to-class="opacity-0 translate-y-[-8px]">
      <div v-if="isOpen"
           ref="dropdownRef"
           :style="{
            position: 'absolute',
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            width: `${dropdownPosition.width}px`,
            zIndex: 9999,
          }"
           class="bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
        <div class="max-h-[280px] overflow-y-auto py-1">
          <!-- 分组模式 -->
          <template v-if="hasGroups">
            <div v-for="(group, groupIndex) in props.groups"
                 :key="group.label">
              <!-- 分组标题 -->
              <div class="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 sticky top-0">
                {{ group.label }}
              </div>

              <!-- 分组选项 -->
              <button v-for="option in group.options"
                      :key="option.value"
                      type="button"
                      :class="cn(
                        'w-full px-4 py-3 flex items-center justify-between',
                        'text-left transition-colors',
                        'hover:bg-slate-50',
                        option.value === modelValue && 'bg-blue-50',
                      )"
                      @click="selectOption(option)">
                <!-- 选项内容 -->
                <div class="flex-1 min-w-0 pr-3">
                  <div :class="cn(
                    'font-medium text-sm',
                    option.value === modelValue ? 'text-blue-600' : 'text-slate-900',
                  )">
                    {{ option.label }}
                  </div>
                  <div v-if="option.description || option.address"
                       class="text-xs text-slate-500 mt-1 truncate">
                    {{ option.description || option.address }}
                  </div>
                </div>

                <!-- 勾选图标 -->
                <Check v-if="option.value === modelValue"
                       class="w-5 h-5 text-blue-600 flex-shrink-0" />
              </button>

              <!-- 分组分隔线（最后一组不显示） -->
              <div v-if="groupIndex < props.groups!.length - 1"
                   class="border-t border-slate-100 my-1" />
            </div>
          </template>

          <!-- 不分组模式 -->
          <template v-else>
            <button v-for="option in props.options"
                    :key="option.value"
                    type="button"
                    :class="cn(
                      'w-full px-4 py-3 flex items-center justify-between',
                      'text-left transition-colors',
                      'hover:bg-slate-50',
                      option.value === modelValue && 'bg-blue-50',
                    )"
                    @click="selectOption(option)">
              <!-- 选项内容 -->
              <div class="flex-1 min-w-0 pr-3">
                <div :class="cn(
                  'font-medium text-sm',
                  option.value === modelValue ? 'text-blue-600' : 'text-slate-900',
                )">
                  {{ option.label }}
                </div>
                <div v-if="option.description || option.address"
                     class="text-xs text-slate-500 mt-1 truncate">
                  {{ option.description || option.address }}
                </div>
              </div>

              <!-- 勾选图标 -->
              <Check v-if="option.value === modelValue"
                     class="w-5 h-5 text-blue-600 flex-shrink-0" />
            </button>
          </template>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

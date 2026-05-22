<script setup lang="ts" generic="T extends Record<string, any>">
import { computed } from 'vue'
import Loading from './Loading.vue'

export interface TableColumn<T = any> {
  /** 列的唯一标识 */
  key: string
  /** 列标题（支持 i18n key） */
  label: string
  /** 数据字段名 */
  field?: keyof T
  /** 列宽度 */
  width?: string
  /** 对齐方式 */
  align?: 'left' | 'center' | 'right'
  /** 格式化函数 */
  formatter?: (value: any, row: T) => string | number
  /** 自定义类名 */
  className?: string
  /** 表头类名 */
  headerClassName?: string
  /** 是否可排序 */
  sortable?: boolean
}

interface Props {
  /** 表格数据 */
  data: T[]
  /** 列配置 */
  columns: TableColumn<T>[]
  /** 行唯一标识字段 */
  rowKey?: keyof T | ((row: T) => string | number)
  /** 空状态文本 */
  emptyText?: string
  /** 加载状态 */
  loading?: boolean
  /** 加载文本 */
  loadingText?: string
  /** 表格类名 */
  tableClass?: string
  /** 是否显示边框 */
  bordered?: boolean
  /** 是否显示斑马纹 */
  striped?: boolean
  /** 是否显示 hover 效果 */
  hoverable?: boolean
  /** 行高 */
  rowHeight?: string
  /** 是否允许横向滚动 */
  scrollable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  rowKey: 'id',
  emptyText: '暫無數據',
  loading: false,
  loadingText: '載入中...',
  tableClass: '',
  bordered: true,
  striped: false,
  hoverable: true,
  rowHeight: 'h-16',
  scrollable: true,
})

const emit = defineEmits<{
  rowClick: [row: T]
  cellClick: [row: T, column: TableColumn<T>]
}>()

// 获取行的唯一标识
const getRowKey = (row: T, index: number): string | number => {
  if (typeof props.rowKey === 'function') {
    return props.rowKey(row)
  }
  return row[props.rowKey] ?? index
}

// 获取单元格的值
const getCellValue = (row: T, column: TableColumn<T>): any => {
  if (column.formatter) {
    const rawValue = column.field ? row[column.field] : row
    return column.formatter(rawValue, row)
  }

  if (column.field) {
    return row[column.field]
  }

  return ''
}

// 获取列的对齐类名
const getAlignClass = (align?: 'left' | 'center' | 'right'): string => {
  const alignMap = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }
  return alignMap[align || 'left']
}

// 处理行点击
const handleRowClick = (row: T) => {
  emit('rowClick', row)
}

// 处理单元格点击
const handleCellClick = (row: T, column: TableColumn<T>) => {
  emit('cellClick', row, column)
}

// 表格容器类名
const tableContainerClass = computed(() => {
  const classes = ['w-full']
  if (props.bordered) {
    classes.push('border-separate border-spacing-0')
  }
  return classes.join(' ')
})

// 行类名
const getRowClass = (index: number): string => {
  const classes = [props.rowHeight]
  if (props.hoverable) {
    classes.push('hover:bg-slate-50/80 transition-colors')
  }
  if (props.striped && index % 2 === 1) {
    classes.push('bg-slate-50/50')
  }
  return classes.join(' ')
}
</script>

<template>
  <div :class="scrollable ? 'overflow-x-auto' : ''">
    <div class="relative">
      <!-- 表格 -->
      <table :class="[tableContainerClass, tableClass]">
      <!-- 表头 -->
      <thead>
        <tr class="bg-[var(--table-header)] border-b border-slate-200">
          <th v-for="column in columns"
              :key="column.key"
              :style="{ width: column.width }"
              :class="[
                'px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider shrink-0 whitespace-nowrap',
                getAlignClass(column.align),
                column.headerClassName,
              ]">
            <slot :name="`header-${column.key}`"
                  :column="column">
              {{ column.label }}
            </slot>
          </th>
        </tr>
      </thead>

      <!-- 表体容器 -->
      <tbody class="relative">
        <!-- Loading 覆盖层 -->
        <tr v-if="loading">
          <td :colspan="columns.length"
              class="relative p-0">
            <div class="min-h-[300px] flex items-center justify-center">
              <Loading :text="loadingText" />
            </div>
          </td>
        </tr>

        <!-- 空状态 -->
        <tr v-else-if="data.length === 0">
          <td :colspan="columns.length"
              class="text-center py-12 text-slate-500 shrink-0 whitespace-nowrap">
            <slot name="empty">
              {{ emptyText }}
            </slot>
          </td>
        </tr>

        <!-- 数据行 -->
        <template v-else>
          <tr v-for="(row, index) in data"
              :key="getRowKey(row, index)"
              :class="getRowClass(index)"
              @click="handleRowClick(row)">
            <td v-for="column in columns"
                :key="column.key"
                :class="[
                  'px-6 py-3 text-sm shrink-0 whitespace-nowrap',
                  getAlignClass(column.align),
                  column.className,
                ]"
                @click.stop="handleCellClick(row, column)">
              <!-- 自定义单元格插槽 -->
              <slot :name="`cell-${column.key}`"
                    :row="row"
                    :column="column"
                    :value="getCellValue(row, column)">
                {{ getCellValue(row, column) }}
              </slot>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
    </div>
  </div>
</template>

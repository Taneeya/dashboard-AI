<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from './Button.vue'
import Input from './Input.vue'

interface Props {
  /** 当前页码 */
  page?: number
  /** 每页条数 */
  pageSize?: number
  /** 总记录数 */
  total: number
  /** 是否显示总记录数 */
  showTotal?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  page: 1,
  pageSize: 10,
  showTotal: true,
})

const emit = defineEmits<{
  'update:page': [page: number]
  change: [page: number]
}>()

const { t } = useI18n()

// 计算总页数
const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

// 处理页码变更
const handlePageChange = (page: number) => {
  const clampedPage = Math.min(Math.max(1, page), totalPages.value)
  if (clampedPage !== props.page) {
    emit('update:page', clampedPage)
    emit('change', clampedPage)
  }
}

// 处理输入框变更
const handleInputChange = (value: string | number) => {
  const page = Number(value)
  if (Number.isFinite(page)) {
    handlePageChange(Math.trunc(page))
  }
}

// 上一页
const handlePrev = () => {
  handlePageChange(props.page - 1)
}

// 下一页
const handleNext = () => {
  handlePageChange(props.page + 1)
}

// 是否禁用上一页
const isPrevDisabled = computed(() => props.page === 1)

// 是否禁用下一页
const isNextDisabled = computed(() => props.page === totalPages.value)
</script>

<template>
  <div class="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-white">
    <!-- 总记录数 -->
    <span v-if="showTotal"
          class="text-sm text-slate-500">
      {{ t('common.totalRecords', { count: total }) }}
    </span>
    <div v-else />

    <!-- 分页控件 -->
    <div class="flex items-center gap-4">
      <!-- 上一页 -->
      <Button variant="outline"
              size="sm"
              :disabled="isPrevDisabled"
              @click="handlePrev">
        {{ t('common.pagination.prev') }}
      </Button>

      <!-- 页码输入 -->
      <div class="flex items-center gap-2">
        <span class="text-sm text-slate-500">{{ t('common.pagination.page') }}</span>
        <Input :model-value="page"
               type="number"
               :min="1"
               :max="totalPages"
               class="w-16 text-center"
               @update:model-value="handleInputChange" />
        <span class="text-sm text-slate-500">
          {{ t('common.pagination.of', { total: totalPages }) }}
        </span>
      </div>

      <!-- 下一页 -->
      <Button variant="outline"
              size="sm"
              :disabled="isNextDisabled"
              @click="handleNext">
        {{ t('common.pagination.next') }}
      </Button>
    </div>
  </div>
</template>

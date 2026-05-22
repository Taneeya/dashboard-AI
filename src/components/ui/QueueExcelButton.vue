<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Download, Loader2 } from 'lucide-vue-next'
import { toast } from '../../composables/useToast'
import { downloadTaskQueueExcel } from '../../lib/taskQueueExcel'
import type { ExcelExportRequester } from '../../lib/taskQueueExcel'
import { cn } from '../../lib/utils'

const props = withDefaults(
  defineProps<{
    /** 任务队列 ID，由外部解析后传入 */
    queueId: number | null | undefined
    /** 自定义文件名（不含路径），默认 task-queue-{id}-{timestamp}.xlsx */
    fileName?: string
    /** 是否占满容器宽度 */
    block?: boolean
    /** 可选：覆盖导出接口（如 api.taskQueues.exportList / api.distributions.exportList） */
    exportRequester?: ExcelExportRequester
    class?: string
  }>(),
  {
    block: true,
    class: '',
  },
)

const emit = defineEmits<{
  (e: 'success'): void
  (e: 'error', err: unknown): void
}>()

const { t } = useI18n()
const loading = ref(false)

const disabled = computed(() => {
  const id = props.queueId
  const n = Number(id)
  return loading.value || id == null || !Number.isFinite(n) || n <= 0
})

async function handleClick(ev: MouseEvent) {
  ev.stopPropagation()
  const id = Number(props.queueId)
  if (!id) {
    toast({ message: t('approval.detail.downloadExcelInvalidQueue'), type: 'error' })
    return
  }

  loading.value = true
  try {
    await downloadTaskQueueExcel(id, props.fileName, {
      requester: props.exportRequester,
    })
    toast({ message: t('approval.detail.downloadExcelSuccess'), type: 'success' })
    emit('success')
  } catch (err: any) {
    console.error('downloadTaskQueueExcel', err)
    const msg =
      err?.message === 'INVALID_QUEUE_ID'
        ? t('approval.detail.downloadExcelInvalidQueue')
        : err?.message || t('approval.detail.downloadExcelFail')
    toast({ message: msg, type: 'error' })
    emit('error', err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    :class="
      cn(
        'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm transition-colors',
        'hover:bg-slate-50 hover:border-slate-300',
        'disabled:pointer-events-none disabled:opacity-50',
        props.block && 'w-full',
        props.class,
      )
    "
    @click="handleClick">
    <Loader2 v-if="loading"
             class="size-4 shrink-0 animate-spin text-slate-600" />
    <Download v-else
              class="size-4 shrink-0 text-slate-600" />
    <span>{{ t('approval.detail.downloadExcel') }}</span>
  </button>
</template>

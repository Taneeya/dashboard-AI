import { api } from '../api/client'

export type ExcelExportRequester = (id: number, params: { format: 'blob' }) => Promise<{ data: unknown }>

export interface DownloadTaskQueueExcelOptions {
  /** 可注入不同导出接口，默认使用 distributions.exportList */
  requester?: ExcelExportRequester
}

/**
 * 导出任务队列为 Excel（与任务队列详情导出接口一致）
 */
export async function downloadTaskQueueExcel(
  queueId: number,
  fileName?: string,
  options?: DownloadTaskQueueExcelOptions,
): Promise<void> {
  if (!queueId || !Number.isFinite(queueId)) {
    throw new Error('INVALID_QUEUE_ID')
  }

  const requester = options?.requester ?? api.distributions.exportList
  const response = await requester(queueId, {
    format: 'blob' as any,
  })

  let blob: Blob
  if (response.data instanceof Blob) {
    blob = response.data
  } else {
    blob = new Blob([response.data as BlobPart], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
  }

  const name = fileName ?? `task-queue-${queueId}-${Date.now()}.xlsx`
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  setTimeout(() => {
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }, 100)
}

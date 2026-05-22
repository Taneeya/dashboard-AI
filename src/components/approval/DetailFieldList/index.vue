<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Component } from 'vue'
import CopyButton from '@/components/ui/CopyButton.vue'
import { getFieldConfigs } from './field-config'
import { getFieldValue, formatFieldValue, shouldShowField } from './field-renderer'
import { FieldType } from './types'

interface Props {
  /** 数据对象 */
  data: Record<string, any>
  /** 要显示的字段列表（可选，默认显示所有字段） */
  fields?: string[]
  /** 标题（可选） */
  title?: string
  /** 图标组件（可选） */
  icon?: Component
}

const props = defineProps<Props>()

const { t } = useI18n()

// 获取字段配置
const fieldConfigs = getFieldConfigs(props.fields)
</script>

<template>
  <div class="rounded-lg border border-slate-200 p-5 space-y-4">
    <!-- 标题区域 -->
    <div v-if="title || icon"
         class="flex items-center gap-2">
      <component :is="icon"
                 v-if="icon"
                 class="w-4 h-4 text-slate-500" />
      <div v-if="title"
           class="text-sm font-semibold text-slate-900">
        {{ title }}
      </div>
    </div>

    <!-- 字段列表 -->
    <div class="space-y-3">
      <template v-for="config in fieldConfigs"
                :key="config.key">
        <div v-if="shouldShowField(data, config)"
             :class="[
               'flex items-center justify-between',
               config.key === 'DistributionType' ? 'pt-3 border-t border-slate-100' : '',
             ]">
          <!-- 字段标签 -->
          <span class="text-sm text-slate-500">
            {{ t(config.labelKey) }}
          </span>

          <!-- 字段值 -->
          <div class="flex items-center gap-1">
            <!-- 地址类型：显示缩短地址 + 复制按钮 -->
            <template v-if="config.type === FieldType.ADDRESS">
              <span class="text-sm font-medium text-slate-900 font-mono">
                {{ formatFieldValue(getFieldValue(data, config), config, t) }}
              </span>
              <CopyButton :text="getFieldValue(data, config)" />
            </template>

            <!-- 链接类型：显示查看链接 -->
            <a v-else-if="config.type === FieldType.LINK"
               class="text-sm font-semibold text-slate-900 hover:text-[var(--primary)]"
               :href="getFieldValue(data, config)"
               target="_blank"
               rel="noreferrer">
              {{ t('common.view') }}
            </a>

            <!-- 其他类型：普通文本显示 -->
            <span v-else
                  class="text-sm font-medium text-slate-900">
              {{ formatFieldValue(getFieldValue(data, config), config, t) }}
            </span>
          </div>
        </div>
      </template>
    </div>

    <div v-if="$slots.footer"
         class="pt-4 mt-4 border-t border-slate-100">
      <slot name="footer" />
    </div>
  </div>
</template>

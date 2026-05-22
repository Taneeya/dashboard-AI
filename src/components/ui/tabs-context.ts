import type { InjectionKey, Ref } from 'vue'

export type TabsCtx = {
  value: Ref<string>
  setValue: (v: string) => void
}

export const TabsKey: InjectionKey<TabsCtx> = Symbol('Tabs')

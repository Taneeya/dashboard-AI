import type { InjectionKey } from 'vue'

export type DropdownMenuCtx = {
  open: { value: boolean }
  setOpen: (v: boolean) => void
}

export const DropdownMenuKey: InjectionKey<DropdownMenuCtx> = Symbol('DropdownMenu')

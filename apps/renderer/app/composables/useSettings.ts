import type { SettingsPatch } from '#settings'
import { mergeSettings } from '#settings'

export function useSettingsOpen() {
  return useState<boolean>('settings:open', () => false)
}

export function useSettings() {
  const state = useAppState()
  const save = useSaveSettings()
  const open = useSettingsOpen()
  const pending = shallowRef<SettingsPatch>({})
  const values = computed(() => mergeSettings(toRaw(state.value.settings), pending.value))
  let timer: ReturnType<typeof setTimeout>

  async function flush() {
    clearTimeout(timer)
    const changes = pending.value
    if (Object.keys(changes).length && await save(changes) && pending.value === changes)
      pending.value = {}
  }

  function edit(changes: SettingsPatch) {
    const next = { ...pending.value }
    for (const key of Object.keys(changes) as (keyof SettingsPatch)[]) {
      next[key] = {
        ...next[key],
        ...changes[key],
      }
    }
    pending.value = next
    clearTimeout(timer)
    timer = setTimeout(flush, 500)
  }

  watch(open, (visible) => {
    if (!visible)
      void flush()
  })
  window.addEventListener('beforeunload', flush)
  onScopeDispose(() => {
    window.removeEventListener('beforeunload', flush)
    void flush()
  })

  return { open, values, edit }
}

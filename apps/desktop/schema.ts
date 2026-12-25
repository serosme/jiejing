export function defaults() {
  return {
    general: {
      silentStart: true,
    },
  }
}

export type Settings = ReturnType<typeof defaults>
export type SettingsPatch = { [K in keyof Settings]?: Partial<Settings[K]> }

// 仅合并本次修改的字段。
export function mergeSettings(current: Settings, changes: SettingsPatch): Settings {
  const next = structuredClone(current)
  for (const key of Object.keys(current) as (keyof Settings)[])
    Object.assign(next[key], changes[key])
  return next
}

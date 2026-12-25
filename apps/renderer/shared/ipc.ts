import type { Settings, SettingsPatch } from '../../desktop/schema.ts'

export interface State {
  settings: Settings
}

export interface ActionNode {
  label: string
  children?: ActionNode[]
}

export interface ApplicationInfo {
  name: string
}

export interface FolderEntry {
  label: string
}

export interface ElectronAPI {
  hideWindow: () => Promise<void>
  getState: () => Promise<State>
  onState: (listener: (changes: Partial<State>) => void) => () => void
  saveSettings: (changes?: SettingsPatch) => Promise<void>
  getActions: () => Promise<ActionNode[]>
  runAction: (label: string) => Promise<void>
  getApplications: () => Promise<ApplicationInfo[]>
  openApplication: (name: string) => Promise<void>
  getFolders: () => Promise<FolderEntry[]>
  openFolder: (label: string) => Promise<void>
}

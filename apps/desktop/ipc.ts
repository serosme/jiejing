import type { State } from '../renderer/shared/ipc.ts'
import type { SettingsPatch } from './schema.ts'
import { BrowserWindow, ipcMain } from 'electron'
import { getActions, runAction } from './command/actions.ts'
import { getApplications, openApplication } from './command/applications.ts'
import { getFolders, openFolder } from './command/folders.ts'
import { defaults, mergeSettings } from './schema.ts'
import { writeSettings } from './settings.ts'
import { getWindows } from './windows.ts'

function safely(action: () => void) {
  try {
    action()
  }
  catch (error) {
    console.warn(error)
  }
}

export function registerIpcHandlers(state: State) {
  ipcMain.handle('window:hide', event =>
    BrowserWindow.fromWebContents(event.sender)?.hide())

  ipcMain.handle('state:get', () => state)

  ipcMain.handle('settings:save', (_, changes?: SettingsPatch) => {
    const settings = changes
      ? mergeSettings(state.settings, changes)
      : defaults()
    writeSettings(settings)
    state.settings = settings
    for (const { win } of getWindows()) {
      if (win.isDestroyed() || win.webContents.isDestroyed())
        continue
      win.webContents.send('state', { settings })
    }
  })

  ipcMain.handle('command:actions', () => getActions())
  ipcMain.handle('command:run', (_, label: string) => safely(() => runAction(label)))
  ipcMain.handle('command:applications', () => getApplications())
  ipcMain.handle('command:open-application', (_, name: string) => safely(() => openApplication(name)))
  ipcMain.handle('command:folders', () => getFolders())
  ipcMain.handle('command:open-folder', (_, label: string) => safely(() => openFolder(label)))
}

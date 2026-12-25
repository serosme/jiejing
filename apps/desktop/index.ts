import { app, globalShortcut } from 'electron'
import { registerIpcHandlers } from './ipc.ts'
import { readSettings } from './settings.ts'
import { createTray } from './tray.ts'
import { openPaletteWindow, showPaletteWindow, togglePaletteWindow, waitForDevServer } from './windows.ts'

app.commandLine.appendSwitch('lang', 'zh-CN')

if (!app.requestSingleInstanceLock()) {
  app.quit()
}
else {
  let ready = false
  let showRequested = false
  app.on('second-instance', () => {
    if (ready)
      void showPaletteWindow()
    else
      showRequested = true
  })

  app.whenReady()
    .then(async () => {
      if (!app.isPackaged)
        await waitForDevServer()

      const state = {
        settings: readSettings(),
      }
      registerIpcHandlers(state)
      createTray()
      globalShortcut.register('Alt+Space', () => void togglePaletteWindow())

      ready = true
      await openPaletteWindow(showRequested || !state.settings.general.silentStart)
    })
    .catch((error) => {
      console.error(error)
      app.quit()
    })

  app.on('will-quit', () => globalShortcut.unregisterAll())
}

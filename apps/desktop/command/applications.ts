import { spawnProcess, spawnProcessSync } from './spawn.ts'

interface ApplicationItem {
  name: string
  id: string
}

const getStartApps = '[Console]::OutputEncoding = [Text.UTF8Encoding]::UTF8; Get-StartApps | ConvertTo-Json'

let lastApplications: ApplicationItem[] = []

function getAllApplications(): ApplicationItem[] {
  try {
    const stdout = spawnProcessSync('powershell', ['-NoProfile', '-Command', getStartApps])
    const parsed = JSON.parse(stdout) as Array<{ Name: string, AppID: string }> | { Name: string, AppID: string }
    const applications = Array.isArray(parsed)
      ? parsed
      : [parsed]

    lastApplications = [
      ...new Map(applications.map(item => [item.Name, item])).values(),
    ]
      .map(item => ({ name: item.Name, id: item.AppID }))
  }
  catch (error) {
    console.error(error)
    lastApplications = []
  }
  return lastApplications
}

export function getApplications(): { name: string }[] {
  return getAllApplications().map(({ name }) => ({ name }))
}

export function openApplication(name: string): void {
  const application = lastApplications.find(item => item.name === name)
  if (!application)
    return

  spawnProcess('explorer.exe', [`shell:AppsFolder\\${application.id}`])
}

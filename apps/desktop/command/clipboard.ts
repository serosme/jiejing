import { spawnProcessSync } from './spawn.ts'

const readClipboardScript = `
[Console]::OutputEncoding = [Text.UTF8Encoding]::UTF8
$files = @(Get-Clipboard -Format FileDropList -ErrorAction SilentlyContinue | ForEach-Object {
  if ($_.FullName) { $_.FullName } else { [string]$_ }
} | Where-Object { $_ })
if ($files.Count -gt 0) {
  [PSCustomObject]@{ kind = 'files'; paths = $files } | ConvertTo-Json -Compress
}
else {
  $text = Get-Clipboard -Raw -ErrorAction SilentlyContinue
  [PSCustomObject]@{ kind = 'text'; text = $text } | ConvertTo-Json -Compress
}
`.trim()

export function readClipboardPaths(): string[] {
  const output = spawnProcessSync('powershell', [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    readClipboardScript,
  ]).trim()
  if (!output)
    return []

  try {
    const data = JSON.parse(output) as { kind?: string, paths?: unknown, text?: unknown }
    if (data.kind === 'files' && Array.isArray(data.paths)) {
      return data.paths.filter((path): path is string => typeof path === 'string' && path.length > 0)
    }
    if (data.kind === 'text' && typeof data.text === 'string') {
      const path = data.text.trim().replace(/^"|"$/g, '')
      return path
        ? [path]
        : []
    }
  }
  catch (error) {
    console.error(error)
  }
  return []
}

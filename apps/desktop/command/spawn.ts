import { spawn, spawnSync } from 'node:child_process'
import { homedir } from 'node:os'

export function spawnProcess(command: string, args: string[]) {
  const child = spawn(command, args, {
    detached: true,
    stdio: 'ignore',
    cwd: homedir(),
  })
  child.on('error', error => console.error(error))
  child.unref()
}

export function spawnProcessSync(command: string, args: string[]) {
  const { stdout } = spawnSync(command, args, {
    encoding: 'buffer',
    windowsHide: true,
    cwd: homedir(),
  })
  return decodeOutput(stdout)
}

function decodeOutput(bytes: Uint8Array | null): string {
  if (!bytes?.length)
    return ''
  const text = new TextDecoder('utf-8').decode(bytes)
  return text.includes('\uFFFD')
    ? new TextDecoder('gbk').decode(bytes)
    : text
}

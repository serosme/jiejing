import { Buffer } from 'node:buffer'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, extname, join, resolve } from 'node:path'
import { readClipboardPaths } from './clipboard.ts'
import { spawnProcess } from './spawn.ts'

const codeExe = join(homedir(), 'scoop', 'apps', 'vscode', 'current', 'Code.exe')
const mpvExe = join(homedir(), 'scoop', 'apps', 'mpv', 'current', 'mpv.exe')
const workspaceDir = join(homedir(), 'workspace')

const imageExts = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.bmp',
  '.tif',
  '.tiff',
  '.avif',
  '.heic',
  '.heif',
])

const mediaExts = new Set([
  '.mp3',
  '.flac',
  '.wav',
  '.aac',
  '.m4a',
  '.ogg',
  '.opus',
  '.wma',
  '.ape',
  '.aiff',
  '.aif',
  '.mka',
  '.mp4',
  '.mkv',
  '.avi',
  '.mov',
  '.wmv',
  '.flv',
  '.webm',
  '.m4v',
  '.mpg',
  '.mpeg',
  '.ts',
  '.m2ts',
  '.mts',
  '.vob',
  '.3gp',
  '.ogv',
  '.rm',
  '.rmvb',
])

export function openTerminalFromClipboard(): void {
  const path = readClipboardPaths()[0]
  let cwd: string | undefined
  if (path) {
    try {
      const stat = statSync(path)
      if (stat.isDirectory())
        cwd = resolve(path)
      else if (stat.isFile())
        cwd = dirname(resolve(path))
    }
    catch {
      // 路径无效或不可访问时使用终端默认目录。
    }
  }

  openTerminal(undefined, cwd)
}

export function openTerminal(command?: string, cwd?: string): void {
  // -w 0 表示在最近使用的窗口里新开标签页，而不是弹出新窗口。
  const args = ['-w', '0']
  if (cwd)
    args.push('-d', cwd.replaceAll(';', '\\;'))
  if (command)
    args.push('powershell', '-NoExit', '-EncodedCommand', toEncodedCommand(command))

  spawnProcess('wt.exe', args)
}

export function openCodeFromClipboard(): void {
  const paths = readClipboardPaths().filter(path => existsSync(path))
  spawnProcess(codeExe, paths)
}

export function openMpvFromClipboard(): void {
  const mediaFiles = readClipboardPaths().filter((path) => {
    try {
      return statSync(path).isFile() && isMedia(path)
    }
    catch {
      return false
    }
  })

  if (!mediaFiles.length) {
    spawnProcess(mpvExe, ['--no-border', '--idle=yes', '--force-window=yes'])
    return
  }

  const args = ['--no-border']
  if (mediaFiles.some(isImage))
    args.push('--image-display-duration=inf')
  args.push(...mediaFiles)
  spawnProcess(mpvExe, args)
}

export function startPi(): void {
  const path = readClipboardPaths()[0]
  // 剪贴板里是文件或无效路径时，默认在工作区启动。
  if (path && existsSync(path) && statSync(path).isDirectory()) {
    openTerminal('pi', path)
    return
  }

  mkdirSync(workspaceDir, { recursive: true })
  openTerminal('pi', workspaceDir)
}

function isImage(path: string): boolean {
  return imageExts.has(extname(path).toLowerCase())
}

function isMedia(path: string): boolean {
  return isImage(path) || mediaExts.has(extname(path).toLowerCase())
}

function toEncodedCommand(command: string): string {
  return Buffer.from(command, 'utf16le').toString('base64')
}

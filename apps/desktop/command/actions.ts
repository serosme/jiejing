import type { ActionNode } from '../../renderer/shared/ipc.ts'
import { openCodeFromClipboard, openMpvFromClipboard, openTerminal, openTerminalFromClipboard, startPi } from './terminal.ts'

interface ActionDefinition {
  label: string
  action?: () => void
  children?: ActionDefinition[]
}

const actions: ActionDefinition[] = [
  {
    label: 'Pi',
    action: startPi,
  },
  {
    label: 'Terminal',
    action: openTerminalFromClipboard,
  },
  {
    label: 'VS Code',
    action: openCodeFromClipboard,
  },
  {
    label: 'mpv',
    action: openMpvFromClipboard,
  },
  {
    label: 'Update',
    children: [
      {
        label: 'Scoop',
        action: () => openTerminal('scoop update; scoop update *; scoop cleanup *'),
      },
      {
        label: 'Mise',
        action: () => openTerminal([
          'mise upgrade',
          'mise prune',
          '$env:MISE_PRERELEASES = \'true\'',
          '$env:MISE_MINIMUM_RELEASE_AGE = \'0\'',
          'mise outdated --bump',
          'Write-Host "Upgrade: mise upgrade <tool>" -ForegroundColor DarkGray',
        ].join('; ')),
      },
      {
        label: 'Winget',
        action: () => openTerminal('winget update --all'),
      },
    ],
  },
  {
    label: 'OpenList',
    action: () => openTerminal('openlist server'),
  },
  {
    label: 'Aria2',
    action: () => openTerminal('aria2c --enable-rpc --rpc-allow-origin-all=true'),
  },
]

function toNode(entry: ActionDefinition): ActionNode {
  const node: ActionNode = {
    label: entry.label,
  }
  if (entry.children?.length)
    node.children = entry.children.map(toNode)
  return node
}

export function getActions(): ActionNode[] {
  return actions.map(toNode)
}

export function runAction(label: string): void {
  findAction(actions, label)?.action?.()
}

function findAction(entries: ActionDefinition[], label: string): ActionDefinition | undefined {
  for (const entry of entries) {
    if (entry.label === label)
      return entry

    const found = entry.children && findAction(entry.children, label)
    if (found)
      return found
  }
}

<script setup lang="ts">
import type { CommandPaletteGroup, CommandPaletteItem } from '@nuxt/ui'
import type { ActionNode, ApplicationInfo, FolderEntry } from '#shared/ipc'
import { pinyin } from 'pinyin-pro'

useHead({ title: '命令面板' })

const settingsOpen = useSettingsOpen()
const actions = ref<ActionNode[]>([])
const applications = ref<ApplicationInfo[]>([])
const folders = ref<FolderEntry[]>([])

const actionIcons: Record<string, string> = {
  'Pi': 'i-lucide-square-terminal',
  'Terminal': 'i-lucide-terminal',
  'VS Code': 'i-lucide-code',
  'mpv': 'i-lucide-play',
  'Update': 'i-lucide-refresh-cw',
  'Scoop': 'i-lucide-app-window',
  'Mise': 'i-lucide-package',
  'Winget': 'i-lucide-monitor',
  'OpenList': 'i-lucide-server',
  'Aria2': 'i-lucide-download',
  'Settings': 'i-lucide-settings',
}

function toActionItem(entry: ActionNode): CommandPaletteItem {
  if (entry.children?.length) {
    return {
      label: entry.label,
      icon: actionIcons[entry.label],
      children: entry.children.map(toActionItem),
    }
  }

  return {
    label: entry.label,
    icon: actionIcons[entry.label],
    onSelect: () => {
      void window.electronAPI.runAction(entry.label)
    },
  }
}

window.electronAPI.getActions().then((data) => {
  actions.value = data
}).catch(error => console.error(error))
window.electronAPI.getApplications().then((data) => {
  applications.value = data
}).catch(error => console.error(error))
window.electronAPI.getFolders().then((data) => {
  folders.value = data
}).catch(error => console.error(error))

const actionItems = computed<CommandPaletteItem[]>(() => [
  ...actions.value.map(toActionItem),
  {
    label: 'Settings',
    icon: actionIcons.Settings,
    keywords: ['settings', 'preferences'],
    onSelect: () => {
      settingsOpen.value = true
    },
  },
])

const applicationItems = computed<CommandPaletteItem[]>(() =>
  applications.value.map(application => ({
    label: application.name,
    icon: 'i-lucide-app-window',
    keywords: [
      pinyin(application.name, { toneType: 'none', separator: '' }),
      pinyin(application.name, { pattern: 'first', toneType: 'none', separator: '' }),
    ],
    onSelect: () => {
      void window.electronAPI.openApplication(application.name)
    },
  })),
)

const folderItems = computed<CommandPaletteItem[]>(() =>
  folders.value.map(folder => ({
    label: folder.label,
    icon: 'i-lucide-folder',
    onSelect: () => {
      void window.electronAPI.openFolder(folder.label)
    },
  })),
)

const groups = computed<CommandPaletteGroup[]>(() => [
  {
    id: 'action',
    label: '操作',
    items: actionItems.value,
  },
  {
    id: 'application',
    label: '应用',
    items: applicationItems.value,
  },
  {
    id: 'folder',
    label: '文件夹',
    items: folderItems.value,
  },
])

const searchTerm = ref('')
const paletteKey = ref(0)
function resetPalette() {
  searchTerm.value = ''
  nextTick(() => {
    paletteKey.value++
  })
}

// ESC 逐级收起：先清空搜索，再退回上一级，最后隐藏窗口。
function onEscape(event: KeyboardEvent) {
  // 设置弹窗自己处理 ESC。
  if (event.key !== 'Escape' || settingsOpen.value)
    return

  if (searchTerm.value) {
    searchTerm.value = ''
    return
  }

  // 组件内部的二级 history 不对外暴露，返回按钮只在二级时渲染。
  const back = document.querySelector<HTMLElement>('[data-slot="back"]')
  if (back) {
    back.click()
    return
  }

  resetPalette()
  void window.electronAPI.hideWindow()
}

onMounted(() => {
  window.addEventListener('keydown', onEscape)
  window.addEventListener('focus', focusCommandPalette)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onEscape)
  window.removeEventListener('focus', focusCommandPalette)
})
</script>

<template>
  <UCommandPalette
    :key="paletteKey"
    v-model:search-term="searchTerm"
    :groups="groups"
    preserve-group-order
    :fuse="{
      resultLimit: actionItems.length,
      matchAllWhenSearchEmpty: false,
      fuseOptions: {
        keys: ['label', 'suffix', 'keywords'],
      },
    }"
    @update:model-value="resetPalette"
  />

  <div class="fixed inset-0 z-10" @mousedown.prevent="focusCommandPalette" />
</template>

/**
 * 把焦点交还给命令面板的搜索框。
 */
export function focusCommandPalette() {
  document
    .querySelector<HTMLInputElement>('[data-slot="input"] input')
    ?.focus()
}

<script setup lang="ts">
import { defaults } from '#settings'

const { open, values, edit } = useSettings()

const fieldUi = { root: 'place-items-center px-6 py-3', wrapper: 'min-w-0' }
</script>

<template>
  <UModal
    v-model:open="open"
    title="设置"
    :ui="{
      content: 'w-[70vw] max-w-none h-[70vh]',
      body: 'flex-1 min-h-0 p-0',
    }"
    @after:leave="focusCommandPalette()"
  >
    <template #body>
      <div class="h-full overflow-y-auto p-6 scrollbar-none">
        <UCard :ui="{ body: 'p-0' }">
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-semibold text-highlighted">
                通用
              </h2>
              <UButton
                icon="i-lucide-rotate-ccw"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="重置通用设置"
                @click="edit({ general: defaults().general })"
              />
            </div>
          </template>
          <UFormField label="静默启动" orientation="horizontal" :ui="fieldUi">
            <USwitch
              :model-value="values.general.silentStart"
              @update:model-value="edit({ general: { silentStart: $event } })"
            />
          </UFormField>
        </UCard>
      </div>
    </template>
  </UModal>
</template>

<script>
  import { onMount } from 'svelte'
  import { bgConfig, wallpaperPlayer } from '../stores.js'
  import { t } from '../i18n.js'
  import SettingSwitch from './SettingSwitch.svelte'
  import { hintClass, secondaryButtonClass } from './settingsStyles.js'

  const { status, busy, failed } = wallpaperPlayer
  let error = $state('')
  let editing = $state(false)
  let folders = $derived($bgConfig.imageFolders)
  let total = $derived($status.reduce((sum, row) => sum + row.count, 0))

  onMount(wallpaperPlayer.inspect)
  const edit = async (action) => {
    if (editing) return
    error = ''
    editing = true
    await action().catch((reason) => {
      if (reason.name !== 'AbortError') error = 'saveFailed'
    })
    editing = false
  }

  // 文件夹选择器必须直接由用户点击触发，取消时保留原设置。
  const choose = (folder, previous) => edit(async () => {
    if (previous) {
      const permission = await previous.requestPermission({ mode: 'read' })
      if (permission === 'granted') await wallpaperPlayer.refresh()
      else await wallpaperPlayer.inspect()
      return
    }
    const handle = await window.showDirectoryPicker({ mode: 'read' })
    const next = { id: folder?.id || crypto.randomUUID(), name: handle.name, recursive: folder?.recursive || false }
    if (!await bgConfig.linkFolder(next, handle)) {
      error = 'duplicate'
      return
    }
    if (folder) await wallpaperPlayer.refresh()
  })

  const refresh = () => {
    error = ''
    wallpaperPlayer.refresh()
  }
</script>

<svelte:window onfocus={wallpaperPlayer.inspect} />

<div class="space-y-1.5">
  {#each folders as folder (folder.id)}
    {@const row = $status.find(({ id }) => id === folder.id)}
    <div class="rounded-md bg-neutral-100 px-2 py-1 dark:bg-neutral-700/60">
      <div class="flex items-center gap-1.5">
        <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
          <path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
        <span class="min-w-0 flex-1 truncate font-medium" title={folder.name}>{folder.name}</span>
        {#if row?.covered}
          <span class={hintClass}>{$t('wallpaper.covered')}</span>
        {:else if row?.linked}
          <span class={hintClass}>{$t('wallpaper.count', row.count)}</span>
        {:else if row}
          <button type="button" class="underline underline-offset-2" disabled={editing} onclick={() => choose(folder, row.pending)}>{$t('wallpaper.relink')}</button>
        {/if}
        <button type="button" class="size-6 rounded text-base hover:text-red-500" disabled={editing} aria-label={$t('wallpaper.remove', folder.name)} onclick={() => edit(() => bgConfig.removeFolder(folder.id))}>×</button>
      </div>
      <SettingSwitch label={$t('wallpaper.recursive')} checked={folder.recursive} disabled={editing} onchange={(value) => edit(() => bgConfig.setFolderRecursive(folder.id, value))} />
    </div>
  {/each}
  <button type="button" class={secondaryButtonClass} disabled={editing} onclick={() => choose()}>＋ {$t('wallpaper.add')}</button>
  {#if folders.length}
    <div class="flex items-center justify-between gap-2">
      <span class={hintClass} aria-live="polite">{$busy ? $t('wallpaper.scanning') : $t('wallpaper.total', total)}</span>
      <button type="button" disabled={$busy || editing} class="min-h-6 underline underline-offset-2 disabled:opacity-50" onclick={refresh}>{$t('wallpaper.refresh')}</button>
    </div>
  {/if}
  {#if error || $failed}
    <p class="text-red-600 dark:text-red-400" role="alert">{$t('wallpaper.' + (error || 'error'))}</p>
  {/if}
  <p class={hintClass}>{$t('wallpaper.hint')}</p>
</div>

<script>
  import { onDestroy } from 'svelte'
  import { t } from './i18n.js'
  import { clickCounts, editMode, sites } from './stores.js'
  import { deduplicateSitesData } from './dataTransfer.js'

  const defaultToolbarClass = 'not-dark:bg-neutral-800/90 not-dark:text-white dark:bg-white/90 dark:text-black backdrop-blur-sm'
  const defaultButtonClass = 'px-3 py-0.5 rounded text-xs transition-colors not-dark:bg-white/20 not-dark:hover:bg-white/30 dark:bg-black/15 dark:hover:bg-black/25'

  let {
    hintKey = 'settings.editModeHint',
    hint,
    class: toolbarClass = defaultToolbarClass,
    style,
    buttonClass = defaultButtonClass,
    buttonStyle,
  } = $props()

  let resultKey = $state('')
  let resultTimer
  let hintText = $derived($t(hintKey))
  let resultText = $derived(resultKey ? $t(resultKey) : '')

  const handleDeduplicate = () => {
    const merged = deduplicateSitesData(sites, clickCounts)
    resultKey = merged ? 'site.deduplicateDone' : 'site.deduplicateEmpty'
    clearTimeout(resultTimer)
    resultTimer = setTimeout(() => { resultKey = '' }, 4500)
  }

  onDestroy(() => clearTimeout(resultTimer))
</script>

<div class="fixed inset-x-0 top-0 z-40 flex items-center justify-center gap-3 px-4 py-2 text-sm {toolbarClass}" {style}>
  <span class="relative min-w-0 truncate" title={resultText || hintText}>
    <span class:invisible={!!resultText}>
      {#if hint}
        {@render hint(hintText)}
      {:else}
        <svg class="me-1 inline-block size-3.5 align-text-bottom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>{hintText}
      {/if}
    </span>
    <span class="absolute inset-0 truncate" role="status">{resultText}</span>
  </span>
  <div class="flex shrink-0 items-center gap-2 whitespace-nowrap">
    <button type="button" class={buttonClass} style={buttonStyle} onclick={handleDeduplicate}>
      {$t('site.deduplicate')}
    </button>
    <button type="button" class={buttonClass} style={buttonStyle} onclick={() => editMode.set(false)}>
      {$t('settings.editModeDone')}
    </button>
  </div>
</div>

<script>
  import { t } from '../i18n.js'
  import SiteIcon from '../SiteIcon.svelte'
  import { clickCounts, editMode, showSearchBar, resolvedBgStyle, glassConfig, doSearch, searchPlaceholder } from '../stores.js'
  import FolderGlyph from '../FolderGlyph.svelte'
  import { isFolderItem } from '../folders.js'
  import SearchTargetPicker from '../SearchTargetPicker.svelte'
  import SiteSuggestions from '../SiteSuggestions.svelte'
  import EditModeToolbar from '../EditModeToolbar.svelte'
  import { createSiteDrag } from './siteDrag.svelte.js'

  let { sites = [], dark = false, align = 'top', onadd, onedit, ondelete, onopenfolder } = $props()

  // 编辑模式下拖拽排序
  const drag = createSiteDrag()

  const handleSiteClick = (e, site) => {
    if ($editMode) {
      e.preventDefault()
      return
    }
    // 正常打开时累加点击次数，便当主题据此排布
    clickCounts.increment(site.id)
  }

  const handleFolderClick = (e, folder) => {
    e.preventDefault()
    onopenfolder?.({ folder, rect: e.currentTarget?.getBoundingClientRect?.() })
  }

  let searchQuery = $state('')

  let searchInputEl = $state(null)
  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    doSearch(searchQuery.trim())
  }

  let cfg = $derived($glassConfig)
  let actualCols = $derived(Math.min(cfg.cols, sites.length + ($editMode ? 1 : 0)))
  let gridMaxWidth = $derived(`${actualCols * 300}px`)
  let alignClass = $derived(align === 'center' ? 'justify-center-safe py-12' : align === 'bottom' ? 'justify-end-safe pt-12 pb-24' : 'pt-24 pb-12')
</script>

<div class="glass-theme w-full h-full overflow-x-hidden overflow-y-auto flex flex-col items-center {alignClass}
  {$resolvedBgStyle ? '' : 'not-dark:bg-neutral-100 dark:bg-neutral-900'}"
  class:glass-theme-dark={dark}
  style={$resolvedBgStyle}>

  {#if $editMode}
    <EditModeToolbar />
  {/if}

  <div class="mb-8 w-full flex justify-center px-8">
    {#if $showSearchBar}
      <form onsubmit={handleSearch}
        class="glass-pill flex min-h-13 w-full max-w-lg items-center gap-3 rounded-full shadow-(--glass-elevation)">
        <SearchTargetPicker {dark} />
        <SiteSuggestions input={searchInputEl} query={searchQuery} {dark} />
        <input type="text" bind:value={searchQuery} bind:this={searchInputEl}
          placeholder={$searchPlaceholder}
          class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--glass-muted)" />
        <button type="submit" class="ml-2 shrink-0 cursor-pointer text-(--glass-muted) hover:text-inherit" aria-label={$t('search.submit')}>
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/>
          </svg>
        </button>
      </form>
    {/if}
  </div>

  <div class="glass-grid px-4 mx-auto"
    style="max-width: {gridMaxWidth}; grid-template-columns: repeat({actualCols}, minmax(0, 1fr));">
    {#each sites as site, i (site.id)}
      {#if isFolderItem(site)}
        <div
          data-context-item="folder"
          data-item-id={site.id}
          onclick={(e) => handleFolderClick(e, site)}
          onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleFolderClick(e, site) }}
          draggable={$editMode}
          ondragstart={(e) => drag.start(e, i)}
          ondragover={(e) => drag.over(e, i)}
          ondrop={(e) => drag.drop(e, i)}
          ondragend={drag.end}
          data-drop-into={drag.isInto(i)}
          role="button"
          tabindex="0"
          class="glass-pill group flex items-center gap-2 rounded-2xl shadow-(--glass-elevation) sm:gap-4
            {$editMode ? 'ring-1 cursor-grab ' + 'not-dark:ring-black/10 dark:ring-white/20' : ''}
            {$editMode && drag.isTarget(i) ? 'ring-2 not-dark:ring-neutral-800/60 dark:ring-white/60' : ''}"
          style="{$editMode && drag.index === i ? 'opacity:0.4' : ''}"
        >
          <FolderGlyph folder={site} size={32} className="glass-pill-icon shrink-0" />
          <span class="flex-1 truncate text-sm font-medium">{site.name}</span>
          {#if $editMode}
            <div class="ml-auto flex shrink-0 gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              <button class="text-xs text-(--glass-muted) hover:text-inherit"
                onclick={(e) => { e.preventDefault(); e.stopPropagation(); onedit?.(site) }}>{$t('site.editBtn')}</button>
              <button class="text-xs text-(--glass-muted) hover:text-(--glass-danger)"
                onclick={(e) => { e.preventDefault(); e.stopPropagation(); ondelete?.(site.id) }}>{$t('site.delete')}</button>
            </div>
          {/if}
        </div>
      {:else}
        <a href={site.url}
          data-context-item="site"
          data-item-id={site.id}
          onclick={(e) => handleSiteClick(e, site)}
          draggable={$editMode}
          ondragstart={(e) => drag.start(e, i)}
          ondragover={(e) => drag.over(e, i)}
          ondrop={(e) => drag.drop(e, i)}
          ondragend={drag.end}
          data-drop-into={drag.isInto(i)}
          class="glass-pill group flex items-center gap-2 rounded-2xl shadow-(--glass-elevation) sm:gap-4
            {$editMode ? 'ring-1 cursor-grab ' + 'not-dark:ring-black/10 dark:ring-white/20' : ''}
            {$editMode && drag.isTarget(i) ? 'ring-2 not-dark:ring-neutral-800/60 dark:ring-white/60' : ''}"
          style="{$editMode && drag.index === i ? 'opacity:0.4' : ''}">
          <SiteIcon site={site} class="glass-pill-icon shrink-0" style="width: 32px; height: 32px; border-radius: {site.iconRadius ?? 4}%" />
          <span class="flex-1 truncate text-sm font-medium">{site.name}</span>
          {#if $editMode}
            <div class="ml-auto flex shrink-0 gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              <button class="text-xs text-(--glass-muted) hover:text-inherit"
                onclick={(e) => { e.preventDefault(); e.stopPropagation(); onedit?.(site) }}>{$t('site.editBtn')}</button>
              <button class="text-xs text-(--glass-muted) hover:text-(--glass-danger)"
                onclick={(e) => { e.preventDefault(); e.stopPropagation(); ondelete?.(site.id) }}>{$t('site.delete')}</button>
            </div>
          {/if}
        </a>
      {/if}
    {/each}

    {#if $editMode}
      <button type="button" class="glass-pill flex items-center gap-2 rounded-2xl text-(--glass-muted) shadow-(--glass-elevation) sm:gap-4"
        onclick={() => onadd?.()}>
        <div class="flex size-8 shrink-0 items-center justify-center text-xl" aria-hidden="true">+</div>
        <span class="truncate text-sm font-medium">{$t('site.add')}</span>
      </button>
    {/if}
  </div>
</div>

<style>
  .glass-theme {
    --glass-fill: rgb(232 244 251 / 45%);
    --glass-highlight: rgb(255 255 255 / 68%);
    --glass-edge: rgb(255 255 255 / 68%);
    --glass-edge-active: rgb(255 255 255 / 98%);
    --glass-rim: rgb(38 74 91 / 16%);
    --glass-shadow: rgb(27 61 79 / 15%);
    --glass-text: #192e39;
    --glass-muted: #405461;
    --glass-focus: #2c6173;
    --glass-danger: #9e3039;
    color: var(--glass-text);
  }

  .glass-theme-dark {
    --glass-fill: rgb(12 24 39 / 72%);
    --glass-highlight: rgb(229 243 255 / 16%);
    --glass-edge: rgb(215 233 255 / 29%);
    --glass-edge-active: rgb(215 233 255 / 52%);
    --glass-rim: rgb(179 202 232 / 16%);
    --glass-shadow: rgb(0 8 18 / 38%);
    --glass-text: #f5f9ff;
    --glass-muted: #edf4fb;
    --glass-focus: #9ec9f5;
    --glass-danger: #ffadb5;
  }

  .glass-grid {
    display: grid;
    gap: 12px;
    width: 100%;
  }

  .glass-pill {
    --glass-outer-shadow: 0 4px 14px var(--glass-shadow);
    --glass-elevation: var(--glass-outer-shadow),
      inset 0 1px 0 var(--glass-highlight), inset 0 -1px 1px var(--glass-rim);
    padding: 0.75rem clamp(0.5rem, 2vw, 1.25rem);
    background: linear-gradient(155deg, var(--glass-highlight), transparent 78%), var(--glass-fill);
    border: 1px solid var(--glass-edge);
    -webkit-backdrop-filter: blur(16px) saturate(125%);
    backdrop-filter: blur(16px) saturate(125%);
    text-decoration: none;
  }

  .glass-pill:hover,
  .glass-pill:focus-within {
    --glass-outer-shadow: 0 7px 18px var(--glass-shadow);
    border-top-color: var(--glass-edge-active);
  }

  .glass-pill:focus-visible,
  form.glass-pill:focus-within {
    outline: 2px solid var(--glass-focus);
    outline-offset: 2px;
  }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .glass-pill {
      transition: box-shadow 100ms ease-out, border-color 100ms ease-out;
    }

    .glass-pill :global(.glass-pill-icon) {
      transition: transform 150ms ease-out;
    }

    .glass-pill:hover :global(.glass-pill-icon) {
      transform: scale(1.06);
    }
  }
</style>

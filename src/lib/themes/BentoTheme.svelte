<script>
    import { t } from '../i18n.js';
    import { get } from 'svelte/store';
    import SiteIcon from '../SiteIcon.svelte';
    import FolderGlyph from '../FolderGlyph.svelte';
    import {
        editMode,
        showSearchBar,
        showSiteTitle,
        clickCounts,
        bentoConfig,
        doSearch,
        resolvedBgStyle,
        bgIsUniform,
        searchPlaceholder,
    } from '../stores.js';
    import { countSites, isFolderItem, sumFolderClicks } from '../folders.js';
    import SearchTargetPicker from '../SearchTargetPicker.svelte';
    import SiteSuggestions from '../SiteSuggestions.svelte';
    import EditModeToolbar from '../EditModeToolbar.svelte';
    import { createSiteDrag } from './siteDrag.svelte.js';
    import { gridRects, insetTiles } from './bentoLayout.js';

    let { sites = [], dark = false, align = 'center', onadd, onedit, ondelete, onopenfolder } = $props();

    // 编辑模式下拖拽排序
    const drag = createSiteDrag();

    // 页面加载时快照点击次数，避免点击后立即重排
    const initialCounts = { ...get(clickCounts) };

    let query = $state('');

    let searchInputEl = $state(null);
    const handleSearch = (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        doSearch(query.trim());
    }

    const handleSiteClick = (e, site) => {
        if (isFolderItem(site)) {
            e.preventDefault();
            onopenfolder?.({ folder: site, rect: e.currentTarget?.getBoundingClientRect?.() });
            return;
        }
        if ($editMode) {
            e.preventDefault();
        } else {
            clickCounts.increment(site.id);
        }
    }

    // Squarified treemap
    const treemap = (items, w, h) => {
        if (!items.length) return [];
        const total = items.reduce((s, d) => s + d.value, 0);
        const rects = [];
        squarify(
            items.map(d => ({ ...d, area: (d.value / total) * w * h })),
            0,
            0,
            w,
            h,
            rects,
        );
        return rects;
    }

    const squarify = (data, x, y, w, h, rects) => {
        if (!data.length) return;
        if (data.length === 1) {
            rects.push({ ...data[0], x, y, w, h });
            return;
        }
        const horizontal = w >= h;
        const side = horizontal ? h : w;
        let strip = [data[0]];
        let stripArea = data[0].area;

        const worst = (st, sArea) => {
            const len = sArea / side;
            let mx = 0;
            for (const d of st) {
                const r = d.area / len;
                const a = Math.max(len / r, r / len);
                if (a > mx) mx = a;
            }
            return mx;
        }

        for (let i = 1; i < data.length; i++) {
            const next = [...strip, data[i]];
            const nextArea = stripArea + data[i].area;
            if (worst(next, nextArea) <= worst(strip, stripArea)) {
                strip.push(data[i]);
                stripArea = nextArea;
            } else {
                break;
            }
        }

        const len = stripArea / side;
        let offset = 0;
        for (const d of strip) {
            const itemLen = d.area / len;
            if (horizontal) {
                rects.push({ ...d, x, y: y + offset, w: len, h: itemLen });
            } else {
                rects.push({ ...d, x: x + offset, y, w: itemLen, h: len });
            }
            offset += itemLen;
        }

        const rest = data.slice(strip.length);
        if (horizontal) {
            squarify(rest, x + len, y, w - len, h, rects);
        } else {
            squarify(rest, x, y + len, w, h - len, rects);
        }
    }

    const computeLayout = (siteList, counts, cw, ch) => {
        const items = siteList
            .map(s => ({
                id: s.id,
                name: s.name,
                url: isFolderItem(s) ? '#' : s.url,
                value: isFolderItem(s)
                    ? Math.max(1, sumFolderClicks(s, counts) + countSites(s.items || []))
                    : (counts[s.id] || 0) + 1,
            }))
            .sort((a, b) => b.value - a.value);
        // 限制最大最小比例，避免最小区域太小看不清图标和文字
        if (items.length > 1) {
            const maxVal = items[0].value;
            const minAllowed = maxVal * 0.15; // 最小不低于最大值的 15%
            const maxAllowed = maxVal; // 最大保持不变
            for (const item of items) {
                item.value = Math.max(minAllowed, Math.min(maxAllowed, item.value));
            }
        }
        return treemap(items, cw, ch);
    }

    let cfg = $derived($bentoConfig);
    let blurCards = $derived(!$bgIsUniform && cfg.cardBlur > 0 && cfg.cardOpacity < 100);
    // 按容器实际宽度排布：窗口比设置宽度窄时随之收窄，避免磁贴超出右侧产生横向滚动
    const clipId = $props.id();
    let boardRect = $state.raw();
    let layoutW = $derived(boardRect?.width || cfg.width);
    let containerH = $derived(layoutW * 0.6);
    let layout = $derived(cfg.fixed ? [] : insetTiles(computeLayout(sites, initialCounts, layoutW, containerH), cfg.gap));
    let blurRects = $derived(cfg.fixed ? gridRects(sites.length, layoutW, cfg.cols, cfg.gap) : layout);
    let alignClass = $derived(align === 'center' ? 'justify-center-safe py-8' : align === 'bottom' ? 'justify-end-safe pt-8 pb-8' : 'justify-start pt-8 pb-8');
</script>

<div
    class="w-full h-full overflow-x-hidden overflow-y-auto flex flex-col items-center
  {$resolvedBgStyle ? '' : 'not-dark:bg-neutral-100 dark:bg-neutral-900'}"
    style="{$resolvedBgStyle}{$resolvedBgStyle ? ';' : ''}padding-top: {$editMode ? '40px' : '0'}"
>
    {#if $editMode}
        <EditModeToolbar hintKey={cfg.fixed ? 'settings.editModeHint' : 'site.bentoEditModeHint'} />
    {/if}

    <div class="relative z-0 flex flex-col items-center {alignClass} flex-1 w-full px-8"
        class:blur-cards={blurCards}
        style="max-width: {cfg.width + 64}px; --card-blur: {cfg.cardBlur}px; --card-opacity: {cfg.cardOpacity / 100}; --card-radius: {cfg.radius}px">
        {#if $showSearchBar}
            <form data-onboarding="search" onsubmit={handleSearch} class="w-full flex justify-center" style="max-width: {cfg.width}px; margin-bottom: {cfg.gap}px">
                <div
                    class="bento-card relative flex items-center w-full px-5 py-3 transition-colors"
                >
                    <SearchTargetPicker class="mr-3" />
                    <SiteSuggestions input={searchInputEl} query={query} dark={false} />
                    <input
                        type="text"
                        bind:value={query} bind:this={searchInputEl}
                        placeholder={$searchPlaceholder}
                        class="flex-1 bg-transparent outline-none text-sm text-black placeholder:text-black/40"
                    />
                    <button
                        type="submit"
                        class="shrink-0 ml-2 p-0 border-0 bg-transparent cursor-pointer transition-opacity
            text-black/40 hover:opacity-80"
                        aria-label={$t('search.submit')}
                    >
                        <svg
                            class="w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        >
                            <polyline points="9 10 4 15 9 20" /><path d="M20 4v7a4 4 0 0 1-4 4H4" />
                        </svg>
                    </button>
                </div>
            </form>
        {/if}

        <div class="relative w-full shrink-0" style:max-width="{cfg.width}px" bind:contentRect={boardRect}>
            {#if blurCards && sites.length}
                <!-- 整个网格只采样一次背景，裁剪范围与磁贴共用布局，间隙保留原始背景。 -->
                <svg width="0" height="0" class="absolute pointer-events-none" aria-hidden="true">
                    <defs>
                        <clipPath id={clipId}>
                            {#each blurRects as rect}
                                <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h}
                                    rx={Math.min(cfg.radius, rect.w / 2, rect.h / 2)} />
                            {/each}
                        </clipPath>
                    </defs>
                </svg>
                <div class="bento-backdrop absolute inset-0 pointer-events-none" aria-hidden="true"
                    style:clip-path={`url(#${clipId})`}></div>
            {/if}
            {#if cfg.fixed}
                <!-- 固定等分网格 -->
                <div
                    class="grid w-full transform-gpu"
                    style="grid-template-columns: repeat({cfg.cols}, minmax(0, 1fr)); gap: {cfg.gap}px;"
                >
                    {#each sites as site, i (site.id)}
                        <a
                            href={isFolderItem(site) ? '#' : site.url}
                            data-context-item={isFolderItem(site) ? 'folder' : 'site'}
                            data-item-id={site.id}
                            onclick={e => handleSiteClick(e, site)}
                            draggable={$editMode}
                            ondragstart={e => drag.start(e, i)}
                            ondragover={e => drag.over(e, i)}
                            ondrop={e => drag.drop(e, i)}
                            ondragend={drag.end}
                            data-drop-into={drag.isInto(i)}
                            class="bento-card group/tile relative flex flex-col items-center justify-center overflow-hidden transition-opacity aspect-square
                  {$editMode ? 'ring-1 cursor-grab ' + 'not-dark:ring-neutral-300 dark:ring-neutral-600' : ''}
                  {$editMode && drag.isTarget(i) ? 'ring-2 ' + 'not-dark:ring-neutral-800 dark:ring-white' : ''}"
                            style:opacity={$editMode && drag.index === i ? 0.4 : null}
                        >
                            {#if isFolderItem(site)}
                                <FolderGlyph folder={site} size={cfg.iconSize} blurGridPlate={false} className="bento-icon mb-1" />
                            {:else}
                                <SiteIcon site={site} class="bento-icon mb-1" style="width: {cfg.iconSize}px; height: {cfg.iconSize}px; border-radius: {site.iconRadius ?? 4}%" />
                            {/if}
                            {#if $showSiteTitle}
                                <span class="text-xs truncate max-w-9/10 text-black">{site.name}</span>
                            {/if}
                            {#if $editMode}
                                <div class="absolute bottom-1.5 opacity-0 group-hover/tile:opacity-100 flex gap-2 transition-opacity">
                                    <button
                                        class="text-xs px-1.5 py-0.5 rounded
                      not-dark:bg-neutral-100 not-dark:text-neutral-500 not-dark:hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
                                        onclick={e => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            onedit?.(site);
                                        }}>{$t('site.editBtn')}</button
                                    >
                                    <button
                                        class="text-xs px-1.5 py-0.5 rounded
                      text-red-400 not-dark:bg-neutral-100 not-dark:hover:bg-red-50 dark:bg-neutral-700 dark:hover:bg-neutral-600"
                                        onclick={e => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            ondelete?.(site.id);
                                        }}>{$t('site.delete')}</button
                                    >
                                </div>
                            {/if}
                        </a>
                    {/each}
                    {#if $editMode}
                        <button
                            class="flex flex-col items-center justify-center transition-all aspect-square
                not-dark:bg-white/50 not-dark:hover:bg-white not-dark:text-neutral-400 dark:bg-neutral-800/50 dark:hover:bg-neutral-800 dark:text-neutral-500"
                            style="border-radius: {cfg.radius}px; border: 2px dashed {dark ? '#525252' : '#d4d4d4'};"
                            onclick={() => onadd?.()}
                        >
                            <span class="text-2xl mb-1">+</span>
                            <span class="text-xs">{$t('site.add')}</span>
                        </button>
                    {/if}
                </div>
            {:else}
                <!-- Treemap 布局 -->
                <div data-onboarding="sites" class="relative w-full transform-gpu" style:height="{containerH}px">
                    {#each layout as tile (tile.id)}
                        {@const iconSize = Math.max(20, Math.min(cfg.iconSize, Math.min(tile.w, tile.h) * 0.4))}
                        {@const tileSite = sites.find(s => s.id === tile.id) || tile}
                        <a
                            href={tile.url}
                            data-context-item={isFolderItem(tileSite) ? 'folder' : 'site'}
                            data-item-id={tileSite.id}
                            onclick={e => handleSiteClick(e, tileSite)}
                            class="bento-card group/tile absolute flex flex-col items-center justify-center overflow-hidden
                  {$editMode ? 'ring-1 ' + 'not-dark:ring-neutral-300 dark:ring-neutral-600' : ''}"
                            style="left: {tile.x}px; top: {tile.y}px; width: {tile.w}px; height: {tile.h}px;"
                        >
                            {#if isFolderItem(tileSite)}
                                <FolderGlyph folder={tileSite} size={iconSize} blurGridPlate={false} className="bento-icon mb-1" />
                            {:else}
                                <SiteIcon site={tileSite} class="bento-icon mb-1" style="width: {iconSize}px; height: {iconSize}px; border-radius: {tileSite.iconRadius ?? 4}%" />
                            {/if}
                            {#if $showSiteTitle && tile.h > 60}
                                <span class="text-xs truncate max-w-9/10 text-black">{tile.name}</span>
                            {/if}
                            {#if $editMode}
                                <div data-onboarding-edit-actions class="absolute bottom-1.5 opacity-0 group-hover/tile:opacity-100 flex gap-2 transition-opacity">
                                    <button
                                        class="text-xs px-1.5 py-0.5 rounded
                      not-dark:bg-neutral-100 not-dark:text-neutral-500 not-dark:hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
                                        onclick={e => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            onedit?.(tileSite);
                                        }}>{$t('site.editBtn')}</button
                                    >
                                    <button
                                        class="text-xs px-1.5 py-0.5 rounded
                      text-red-400 not-dark:bg-neutral-100 not-dark:hover:bg-red-50 dark:bg-neutral-700 dark:hover:bg-neutral-600"
                                        onclick={e => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            ondelete?.(tile.id);
                                        }}>{$t('site.delete')}</button
                                    >
                                </div>
                            {/if}
                        </a>
                    {/each}
                </div>
            {/if}
        </div>

        {#if $editMode}
            <button
                data-onboarding="add-site"
                aria-label={$t('site.add')}
                class="flex items-center justify-center transition-all mt-3
        not-dark:bg-white/50 not-dark:hover:bg-white not-dark:text-neutral-400 dark:bg-neutral-800/50 dark:hover:bg-neutral-800 dark:text-neutral-500"
                style="width: 56px; height: 56px;
          border-radius: {cfg.radius}px; border: 2px dashed {dark ? '#525252' : '#d4d4d4'};"
                onclick={() => onadd?.()}
            >
                <span class="text-lg">+</span>
            </button>
        {/if}
    </div>
</div>

<style>
    .bento-card {
        background-color: rgb(255 255 255 / var(--card-opacity));
        border: 1px solid rgb(0 0 0 / 6%);
        border-radius: var(--card-radius);
    }

    :global(.dark) .bento-card {
        border-color: rgb(255 255 255 / 8%);
    }

    /* 网站和文件夹只缩放图标整体，独立的磁贴分组避免触发堆叠展开动画。 */
    @property --bento-hover {
        syntax: '<number>';
        inherits: false;
        initial-value: 0;
    }

    .bento-card > :global(.bento-icon) {
        --bento-hover: 0;
        scale: calc(1 + var(--bento-hover) * 0.1);
    }

    @media (hover: hover) {
        .bento-card:hover > :global(.bento-icon) {
            --bento-hover: 1;
        }
    }

    @media (prefers-reduced-motion: no-preference) {
        .bento-card > :global(.bento-icon) {
            transition: --bento-hover 150ms ease-out;
        }
    }

    /* 模糊只作用在独立底层和搜索框上，图标缩放不会改变模糊区域。 */
    .bento-backdrop,
    .blur-cards form > .bento-card {
        -webkit-backdrop-filter: blur(var(--card-blur));
        backdrop-filter: blur(var(--card-blur));
    }

    [data-context-item="folder"] :global(.folder-stack-tile) {
        filter: none;
    }

    [data-context-item="folder"] :global(.folder-grid-plate),
    [data-context-item="folder"] :global(.folder-grid-more) {
        box-shadow: none;
    }
</style>

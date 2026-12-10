<script>
  import { onMount, tick } from 'svelte'
  import { buildOverlayPath, computePopoverPosition, expandSpotlightRect } from './onboardingPosition.js'

  let { steps = [], labels = {}, onstepchange, onclose } = $props()

  let currentIndex = $state(0)
  let spotlight = $state(null)
  let spotlightRadius = $state(14)
  let viewport = $state({ width: window.innerWidth, height: window.innerHeight })
  let popoverPos = $state({ left: 16, top: 16, side: 'bottom', arrowOffset: 24 })
  let popoverEl = $state(null)
  let primaryButtonEl = $state(null)

  let closed = false
  let closeReason = 'dismiss'
  let activeMarkedEl = null
  let activeClickCleanup = null

  let currentStep = $derived(steps[currentIndex] || null)
  let isFirstStep = $derived(currentIndex === 0)
  let isLastStep = $derived(currentIndex >= steps.length - 1)
  let overlayPath = $derived(buildOverlayPath(viewport, spotlight, spotlightRadius))
  let arrowStyle = $derived(
    popoverPos.side === 'top' || popoverPos.side === 'bottom'
      ? `left: ${popoverPos.arrowOffset}px;`
      : `top: ${popoverPos.arrowOffset}px;`
  )

  const clearTargetEffects = () => {
    if (activeMarkedEl) {
      activeMarkedEl.removeAttribute('data-onboarding-active')
      activeMarkedEl = null
    }
    activeClickCleanup?.()
    activeClickCleanup = null
  }

  const finish = (reason = 'dismiss') => {
    if (closed) return
    closed = true
    closeReason = reason
    clearTargetEffects()
    onclose?.(reason)
  }

  const computeSpotlightRadius = (el, box) => {
    const raw = parseFloat(getComputedStyle(el).borderRadius)
    const maxRadius = Math.max(0, Math.min(box.width, box.height) / 2)
    if (!Number.isFinite(raw)) return Math.min(14, maxRadius)
    return Math.max(12, Math.min(maxRadius, raw + 4))
  }

  const measureAndPosition = () => {
    const step = steps[currentIndex]
    const el = step?.getElement?.()
    if (!el || !el.isConnected) return false

    const nextViewport = { width: window.innerWidth, height: window.innerHeight }
    const rect = el.getBoundingClientRect()
    const nextSpotlight = expandSpotlightRect(rect, nextViewport)
    const nextRadius = computeSpotlightRadius(el, nextSpotlight)

    viewport = nextViewport
    spotlight = nextSpotlight
    spotlightRadius = nextRadius

    if (popoverEl) {
      const popoverSize = {
        width: popoverEl.offsetWidth || 320,
        height: popoverEl.offsetHeight || 160,
      }
      popoverPos = computePopoverPosition({
        spotlight: nextSpotlight,
        popover: popoverSize,
        viewport: nextViewport,
        preferredSide: step.side || 'bottom',
        preferredAlign: step.align || 'start',
      })
    }
    return true
  }

  const syncCurrentStep = async () => {
    clearTargetEffects()
    const step = steps[currentIndex]
    const el = step?.getElement?.()
    if (!el || !el.isConnected) {
      finish('missing-target')
      return
    }

    if (step.showEditActions) {
      el.setAttribute('data-onboarding-active', 'organize')
      activeMarkedEl = el
    }

    if (step.allowTargetClick) {
      const handleTargetClick = () => queueMicrotask(() => finish('target-click'))
      el.addEventListener('click', handleTargetClick, { once: true })
      activeClickCleanup = () => el.removeEventListener('click', handleTargetClick)
    }

    el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    await tick()
    measureAndPosition()
    requestAnimationFrame(() => {
      if (!closed) measureAndPosition()
    })
  }

  const goToStep = async (nextIndex) => {
    if (closed || nextIndex < 0 || nextIndex >= steps.length || nextIndex === currentIndex) return
    const prevIndex = currentIndex
    const allowed = onstepchange?.({ from: prevIndex, to: nextIndex })
    if (allowed === false) {
      finish('aborted')
      return
    }
    currentIndex = nextIndex
    await syncCurrentStep()
  }

  const handlePrimaryAction = () => {
    if (!isLastStep) {
      goToStep(currentIndex + 1)
      return
    }
    const step = currentStep
    const targetEl = step?.getElement?.()
    if (step?.onDone) {
      closeReason = 'done'
      step.onDone(targetEl)
      finish('done')
      return
    }
    finish('done')
  }

  const handleKeydown = (event) => {
    if (closed) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      finish('escape')
      return
    }
    if (event.key === 'ArrowRight' && !isLastStep) {
      event.preventDefault()
      goToStep(currentIndex + 1)
      return
    }
    if (event.key === 'ArrowLeft' && !isFirstStep) {
      event.preventDefault()
      goToStep(currentIndex - 1)
      return
    }
    if (event.key === 'Tab' && popoverEl) {
      const focusables = [...popoverEl.querySelectorAll('button:not(:disabled)')]
      if (focusables.length === 0) return
      const currentPos = focusables.indexOf(document.activeElement)
      const nextPos = event.shiftKey
        ? (currentPos <= 0 ? focusables.length - 1 : currentPos - 1)
        : (currentPos === -1 || currentPos >= focusables.length - 1 ? 0 : currentPos + 1)
      event.preventDefault()
      focusables[nextPos].focus()
    }
  }

  onMount(() => {
    const previousFocus = document.activeElement
    syncCurrentStep().then(() => {
      if (!closed) primaryButtonEl?.focus()
    })

    const handleReposition = () => {
      if (!closed) measureAndPosition()
    }

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(handleReposition)
      : null
    if (popoverEl && resizeObserver) resizeObserver.observe(popoverEl)

    window.addEventListener('resize', handleReposition)
    window.addEventListener('scroll', handleReposition, true)

    return () => {
      clearTargetEffects()
      resizeObserver?.disconnect()
      window.removeEventListener('resize', handleReposition)
      window.removeEventListener('scroll', handleReposition, true)
      if (closeReason !== 'done' && closeReason !== 'target-click') {
        previousFocus?.focus?.()
      }
    }
  })
</script>

<svelte:window onkeydown={handleKeydown} />

{#if currentStep}
  <div
    class="fixed inset-0 z-140 pointer-events-none"
    data-onboarding-tour
    data-no-context-menu
    data-keep-folder-open
  >
    <svg class="fixed inset-0 w-full h-full pointer-events-none" aria-hidden="true">
      <path
        d={overlayPath}
        fill-rule="evenodd"
        class="fill-black/55 pointer-events-auto"
        onclick={() => finish('backdrop')}
      />
    </svg>

    {#if spotlight}
      <div
        class="fixed pointer-events-none border-2 not-dark:border-white/90 dark:border-white/75 shadow-lg transition-all duration-150"
        style="left: {spotlight.left}px; top: {spotlight.top}px; width: {spotlight.width}px; height: {spotlight.height}px; border-radius: {spotlightRadius}px;"
        aria-hidden="true"
      ></div>

      {#if !currentStep.allowTargetClick}
        <div
          class="fixed pointer-events-auto"
          style="left: {spotlight.left}px; top: {spotlight.top}px; width: {spotlight.width}px; height: {spotlight.height}px; border-radius: {spotlightRadius}px;"
          role="presentation"
        ></div>
      {/if}
    {/if}

    <div
      bind:this={popoverEl}
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      aria-describedby="onboarding-desc"
      class="onboarding-popover fixed pointer-events-auto rounded-2xl border shadow-2xl p-4 space-y-3 not-dark:bg-white not-dark:border-black/8 not-dark:text-neutral-900 dark:bg-neutral-900 dark:border-white/10 dark:text-neutral-100"
      style="left: {popoverPos.left}px; top: {popoverPos.top}px;"
    >
      <span
        class="onboarding-arrow"
        data-side={popoverPos.side}
        style={arrowStyle}
        aria-hidden="true"
      ></span>

      <div class="flex items-start justify-between gap-2">
        <h3 id="onboarding-title" class="text-base font-semibold leading-6">{currentStep.title}</h3>
        <button
          type="button"
          class="shrink-0 -mr-1 -mt-0.5 px-2 py-1 rounded-lg text-xs transition-colors not-dark:text-neutral-500 not-dark:hover:bg-neutral-100 not-dark:hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          onclick={() => finish('skip')}
        >{labels.skip}</button>
      </div>

      <p id="onboarding-desc" class="text-sm leading-6 not-dark:text-neutral-600 dark:text-neutral-300">
        {currentStep.description}
      </p>

      <div class="flex items-center justify-between gap-3 pt-1">
        <span class="text-xs tabular-nums not-dark:text-neutral-400 dark:text-neutral-500">
          {currentIndex + 1} / {steps.length}
        </span>

        <div class="flex items-center gap-2">
          {#if !isFirstStep}
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors not-dark:bg-neutral-100 not-dark:text-neutral-700 not-dark:hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
              onclick={() => goToStep(currentIndex - 1)}
            >{labels.previous}</button>
          {/if}
          <button
            bind:this={primaryButtonEl}
            type="button"
            class="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors not-dark:bg-neutral-900 not-dark:text-white not-dark:hover:bg-neutral-700 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            onclick={handlePrimaryAction}
          >{isLastStep ? (currentStep.doneLabel || labels.done) : labels.next}</button>
        </div>
      </div>
    </div>
  </div>
{/if}

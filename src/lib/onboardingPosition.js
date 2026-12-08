export const SPOTLIGHT_PADDING = 8
export const POPOVER_GAP = 12
export const VIEWPORT_MARGIN = 16
export const ARROW_EDGE_PADDING = 20

const ALL_SIDES = ['bottom', 'top', 'right', 'left']
const OPPOSITE_SIDE = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export const expandSpotlightRect = (rect, viewport, padding = SPOTLIGHT_PADDING) => {
  const left = clamp(rect.left - padding, 0, viewport.width)
  const top = clamp(rect.top - padding, 0, viewport.height)
  const right = clamp(rect.right + padding, left, viewport.width)
  const bottom = clamp(rect.bottom + padding, top, viewport.height)
  return {
    top,
    left,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  }
}

export const buildOverlayPath = (viewport, spotlight, radius = 14) => {
  const vw = Math.max(0, viewport.width)
  const vh = Math.max(0, viewport.height)
  const outer = `M0 0 H${vw} V${vh} H0 Z`
  if (!spotlight || spotlight.width <= 0 || spotlight.height <= 0) return outer

  const { left: x, top: y, width: w, height: h } = spotlight
  const r = Math.max(0, Math.min(radius, w / 2, h / 2))
  const inner = [
    `M${x + r} ${y}`,
    `H${x + w - r}`,
    `A${r} ${r} 0 0 1 ${x + w} ${y + r}`,
    `V${y + h - r}`,
    `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}`,
    `H${x + r}`,
    `A${r} ${r} 0 0 1 ${x} ${y + h - r}`,
    `V${y + r}`,
    `A${r} ${r} 0 0 1 ${x + r} ${y}`,
    'Z',
  ].join(' ')
  return `${outer} ${inner}`
}

const alignAxis = (start, targetSize, popoverSize, align) => {
  if (align === 'end') return start + targetSize - popoverSize
  if (align === 'center') return start + (targetSize - popoverSize) / 2
  return start
}

const getAvailableSpace = (side, spotlight, viewport, gap, margin) => {
  if (side === 'top') return spotlight.top - gap - margin
  if (side === 'bottom') return viewport.height - margin - (spotlight.bottom + gap)
  if (side === 'left') return spotlight.left - gap - margin
  return viewport.width - margin - (spotlight.right + gap)
}

const fitsSide = (side, spotlight, popover, viewport, gap, margin) => {
  const space = getAvailableSpace(side, spotlight, viewport, gap, margin)
  const needed = side === 'top' || side === 'bottom' ? popover.height : popover.width
  return space >= needed
}

export const computePopoverPosition = ({
  spotlight,
  popover,
  viewport,
  preferredSide = 'bottom',
  preferredAlign = 'start',
  gap = POPOVER_GAP,
  margin = VIEWPORT_MARGIN,
}) => {
  const order = []
  const pushSide = (s) => {
    if (ALL_SIDES.includes(s) && !order.includes(s)) order.push(s)
  }
  pushSide(preferredSide)
  pushSide(OPPOSITE_SIDE[preferredSide])
  ALL_SIDES.forEach(pushSide)

  let side = order.find((candidate) => fitsSide(candidate, spotlight, popover, viewport, gap, margin))
  if (!side) {
    side = order.reduce((best, candidate) => (
      getAvailableSpace(candidate, spotlight, viewport, gap, margin) >
      getAvailableSpace(best, spotlight, viewport, gap, margin)
        ? candidate
        : best
    ), order[0])
  }

  let rawLeft = 0
  let rawTop = 0
  if (side === 'bottom') {
    rawTop = spotlight.bottom + gap
    rawLeft = alignAxis(spotlight.left, spotlight.width, popover.width, preferredAlign)
  } else if (side === 'top') {
    rawTop = spotlight.top - gap - popover.height
    rawLeft = alignAxis(spotlight.left, spotlight.width, popover.width, preferredAlign)
  } else if (side === 'right') {
    rawLeft = spotlight.right + gap
    rawTop = alignAxis(spotlight.top, spotlight.height, popover.height, preferredAlign)
  } else {
    rawLeft = spotlight.left - gap - popover.width
    rawTop = alignAxis(spotlight.top, spotlight.height, popover.height, preferredAlign)
  }

  const maxLeft = Math.max(margin, viewport.width - margin - popover.width)
  const maxTop = Math.max(margin, viewport.height - margin - popover.height)
  const left = clamp(rawLeft, margin, maxLeft)
  const top = clamp(rawTop, margin, maxTop)

  const isVertical = side === 'top' || side === 'bottom'
  const targetCenter = isVertical
    ? spotlight.left + spotlight.width / 2 - left
    : spotlight.top + spotlight.height / 2 - top
  const edgeLength = isVertical ? popover.width : popover.height
  const minOffset = Math.min(ARROW_EDGE_PADDING, edgeLength / 2)
  const maxOffset = Math.max(minOffset, edgeLength - minOffset)
  const arrowOffset = clamp(targetCenter, minOffset, maxOffset)

  return { left, top, side, arrowOffset }
}

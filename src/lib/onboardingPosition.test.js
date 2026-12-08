import { describe, expect, test } from 'bun:test'
import {
  ARROW_EDGE_PADDING,
  VIEWPORT_MARGIN,
  buildOverlayPath,
  computePopoverPosition,
  expandSpotlightRect,
} from './onboardingPosition.js'

describe('onboardingPosition', () => {
  test('expandSpotlightRect 会外扩并钳制在视口内', () => {
    const viewport = { width: 1000, height: 800 }
    expect(expandSpotlightRect({ left: 4, top: 2, right: 998, bottom: 100 }, viewport, 8)).toEqual({
      left: 0,
      top: 0,
      right: 1000,
      bottom: 108,
      width: 1000,
      height: 108,
    })
  })

  test('首选方向空间充足时直接放在首选方向并对齐', () => {
    const pos = computePopoverPosition({
      spotlight: { left: 200, top: 120, right: 500, bottom: 170, width: 300, height: 50 },
      popover: { width: 320, height: 180 },
      viewport: { width: 1280, height: 800 },
      preferredSide: 'bottom',
      preferredAlign: 'start',
    })

    expect(pos.side).toBe('bottom')
    expect(pos.left).toBe(200)
    expect(pos.top).toBe(182)
    expect(pos.arrowOffset).toBe(150)
  })

  test('首选方向空间不足时自动翻转到对侧', () => {
    const pos = computePopoverPosition({
      spotlight: { left: 1180, top: 720, right: 1250, bottom: 770, width: 70, height: 50 },
      popover: { width: 320, height: 180 },
      viewport: { width: 1280, height: 800 },
      preferredSide: 'bottom',
      preferredAlign: 'end',
    })

    expect(pos.side).toBe('top')
    expect(pos.top).toBe(720 - 12 - 180)
    expect(pos.left).toBe(1250 - 320)
    expect(pos.arrowOffset).toBe(1215 - (1250 - 320))
  })

  test('窄屏边缘情况下位置和箭头偏移均被安全钳制', () => {
    const pos = computePopoverPosition({
      spotlight: { left: 0, top: 20, right: 24, bottom: 44, width: 24, height: 24 },
      popover: { width: 320, height: 160 },
      viewport: { width: 360, height: 640 },
      preferredSide: 'right',
      preferredAlign: 'start',
    })

    expect(pos.left).toBe(VIEWPORT_MARGIN)
    expect(pos.top).toBeGreaterThanOrEqual(VIEWPORT_MARGIN)
    expect(pos.arrowOffset).toBeGreaterThanOrEqual(ARROW_EDGE_PADDING)
  })

  test('buildOverlayPath 生成合法的 evenodd 圆角镂空路径', () => {
    const path = buildOverlayPath(
      { width: 1000, height: 800 },
      { left: 100, top: 200, width: 300, height: 80 },
      14,
    )
    expect(path).toContain('M0 0 H1000 V800 H0 Z')
    expect(path).toContain('M114 200')
    expect(path).toContain('A14 14')
  })
})

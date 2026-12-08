import { afterAll, describe, expect, test } from 'bun:test'
import {
  createDynamicFrameScheduler,
  destroyDynamicBackground,
  ensureSeedRandom,
  registerCapturedResizeListeners,
  withCapturedResizeListeners,
} from './dynamicBackgroundRuntime.js'

const originalSeedRandom = Math.seedrandom
const originalWindow = globalThis.window

afterAll(() => {
  Math.seedrandom = originalSeedRandom
  if (originalWindow === undefined) {
    delete globalThis.window
  } else {
    globalThis.window = originalWindow
  }
})

describe('动态背景的随机数', () => {
  // color4bg 以 new Math.seedrandom(seed) 创建随机数；若改成箭头函数会抛出「不是构造函数」，动态背景整个不显示
  test('可以被 new 调用，并返回随机数函数', () => {
    ensureSeedRandom()
    const rng = new Math.seedrandom('youran')
    expect(typeof rng).toBe('function')
    const value = rng()
    expect(value).toBeGreaterThanOrEqual(0)
    expect(value).toBeLessThan(1)
  })

  test('相同种子得到相同序列，不同种子不同', () => {
    ensureSeedRandom()
    const a = new Math.seedrandom('seed-1')
    const b = new Math.seedrandom('seed-1')
    const c = new Math.seedrandom('seed-2')
    const sequence = (rng) => Array.from({ length: 5 }, () => rng())
    expect(sequence(a)).toEqual(sequence(b))
    expect(sequence(new Math.seedrandom('seed-1'))).not.toEqual(sequence(c))
  })
})

describe('动态背景帧调度与监听回收', () => {
  const createFakeFrames = () => {
    let nextId = 1
    const pending = new Map()
    const cancelled = []
    return {
      pending,
      cancelled,
      requestFrame: (callback) => {
        const id = nextId++
        pending.set(id, callback)
        return id
      },
      cancelFrame: (id) => {
        cancelled.push(id)
        pending.delete(id)
      },
      flush: (now) => {
        const entries = [...pending.entries()]
        pending.clear()
        entries.forEach(([, cb]) => cb(now))
      },
    }
  }

  test('按 30 FPS 节流，并在页面隐藏时暂停、恢复可见后继续', () => {
    const frames = createFakeFrames()
    let hidden = false
    let renderCount = 0

    const scheduler = createDynamicFrameScheduler({
      renderFrame: () => { renderCount += 1 },
      isHidden: () => hidden,
      requestFrame: frames.requestFrame,
      cancelFrame: frames.cancelFrame,
      frameInterval: 32,
    })

    scheduler.start()
    frames.flush(100)
    expect(renderCount).toBe(1)

    // 16ms 后尚未到达下一帧间隔，只跳过本次绘制并继续预约下一帧
    frames.flush(116)
    expect(renderCount).toBe(1)
    expect(frames.pending.size).toBe(1)

    // 到达间隔后渲染第 2 帧
    frames.flush(133)
    expect(renderCount).toBe(2)

    // 页面隐藏时立即取消 rAF
    hidden = true
    scheduler.handleVisibilityChange()
    expect(frames.pending.size).toBe(0)
    expect(frames.cancelled.length).toBeGreaterThan(0)

    // 页面恢复可见后立即重新启动调度
    hidden = false
    scheduler.handleVisibilityChange()
    expect(frames.pending.size).toBe(1)
    frames.flush(140)
    expect(renderCount).toBe(3)

    scheduler.destroy()
  })

  test('静态或减弱动态效果模式下渲染 2 帧后彻底停止循环，仅在 resize 时补绘 1 帧', () => {
    const frames = createFakeFrames()
    let renderCount = 0
    let stoppedCount = 0

    const scheduler = createDynamicFrameScheduler({
      renderFrame: () => { renderCount += 1 },
      isStatic: () => true,
      requestFrame: frames.requestFrame,
      cancelFrame: frames.cancelFrame,
      onStopStatic: () => { stoppedCount += 1 },
      frameInterval: 32,
    })

    scheduler.start()
    frames.flush(0)
    frames.flush(35)

    expect(renderCount).toBe(2)
    expect(stoppedCount).toBe(1)
    expect(scheduler.isStoppedStatic()).toBe(true)
    expect(frames.pending.size).toBe(0)

    // 窗口大小变化时补绘一帧后仍保持停止
    scheduler.handleResize()
    expect(frames.pending.size).toBe(1)
    frames.flush(70)
    expect(renderCount).toBe(3)
    expect(frames.pending.size).toBe(0)
  })

  test('destroyDynamicBackground 会解绑捕获到的 window.resize 监听器', () => {
    const listeners = new Map()
    globalThis.window = {
      addEventListener: (type, fn) => {
        if (!listeners.has(type)) listeners.set(type, new Set())
        listeners.get(type).add(fn)
      },
      removeEventListener: (type, fn) => {
        listeners.get(type)?.delete(fn)
      },
    }

    const { result: fakeInstance, listeners: captured } = withCapturedResizeListeners(() => {
      const onResize = () => {}
      window.addEventListener('resize', onResize)
      window.addEventListener('click', () => {})
      return {
        destroy: () => {},
      }
    })
    registerCapturedResizeListeners(fakeInstance, captured)

    expect(listeners.get('resize')?.size).toBe(1)
    expect(listeners.get('click')?.size).toBe(1)

    destroyDynamicBackground(fakeInstance)

    expect(listeners.get('resize')?.size).toBe(0)
    expect(listeners.get('click')?.size).toBe(1)
  })
})

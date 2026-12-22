import { writable } from 'svelte/store'
import { wallpaperLibrary } from './wallpapers.js'

const whenIdle = (callback) => {
  // 页面刚加载时浏览器也可能处于空闲状态，至少等待一帧绘制完成。
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (window.requestIdleCallback) window.requestIdleCallback(callback, { timeout: 2000 })
    else setTimeout(callback, 100)
  }))
}

export const createWallpaperPlayer = (library = wallpaperLibrary, defer = whenIdle) => {
  const url = writable('')
  const status = writable([])
  const busy = writable(false)
  const failed = writable(false)
  let folders = []
  let current = null
  let generation = 0

  const show = (image) => {
    const previous = current
    current = image && { id: image.id, path: image.path, url: URL.createObjectURL(image.blob) }
    url.set(current?.url || '')
    if (previous) URL.revokeObjectURL(previous.url)
  }

  const inspect = async (version = generation) => {
    const rows = await library.inspect(folders)
    if (version === generation) status.set(rows)
  }

  const run = async (version, action) => {
    if (version !== generation) return
    await action().catch(() => {
      if (version === generation) {
        failed.set(true)
        busy.set(false)
      }
    })
  }

  const draw = async (version) => {
    const image = await library.draw(folders, current)
    if (version === generation) show(image)
  }

  const prepare = (version) => defer(() => run(version, async () => {
    if (current) await library.draw(folders, null, true)
    await inspect(version)
  }))

  const rescan = async (version, force) => {
    busy.set(true)
    await library.scan(folders, force)
    if (version !== generation) return
    if (!current || force) await draw(version)
    if (version !== generation) return
    await inspect(version)
    if (version !== generation) return
    busy.set(false)
    prepare(version)
  }

  const refresh = () => {
    failed.set(false)
    const version = ++generation
    return run(version, () => rescan(version, true))
  }

  // 换图会取消上一轮的空闲任务，新一轮仍需检查尚未扫描的目录。
  const checkFolders = (version) => {
    if (version !== generation) return
    if (!current) return rescan(version, false)
    defer(() => run(version, () => rescan(version, false)))
  }

  const change = () => {
    const version = ++generation
    failed.set(false)
    busy.set(false)
    return run(version, async () => {
      await draw(version)
      await checkFolders(version)
    })
  }

  // 只响应来源或目录设置变化，索引更新和其他标签页换图都不替换当前壁纸。
  const configure = (next, reroll = false) => {
    if (JSON.stringify(next) === JSON.stringify(folders)) return reroll && next.length ? change() : undefined
    folders = next
    const version = ++generation
    failed.set(false)
    busy.set(false)
    status.set([])
    if (current && !folders.some(({ id, recursive }) => id === current.id && (recursive || !current.path.includes('/')))) show(null)
    if (!folders.length) return
    return run(version, async () => {
      if (!current || reroll) await draw(version)
      await checkFolders(version)
    })
  }

  return { url, status, busy, failed, configure, refresh, change, inspect: () => run(generation, () => inspect()) }
}

import { wallpaperStorage } from './wallpaperStorage.js'
import { resizeBgBlob } from './bgImages.js'

export const supportsWallpaperFolders = () => typeof window !== 'undefined'
  && typeof window.showDirectoryPicker === 'function'
  && typeof indexedDB !== 'undefined' && !!navigator.locks

export const hasFolderSource = (config) => config?.imageSource === 'folder' && supportsWallpaperFolders()

export const usesWallpaperFolders = (config) => config?.type === 'image' && hasFolderSource(config)

// 设置和备份都只保留可移植的目录信息。
export const normalizeImageSettings = ({ imageSource, imageFolders }) => {
  const result = []
  if (Array.isArray(imageFolders)) {
    const seen = new Set()
    for (const folder of imageFolders) {
      if (!folder || typeof folder.id !== 'string' || !folder.id || typeof folder.name !== 'string') continue
      if (seen.has(folder.id)) continue
      seen.add(folder.id)
      result.push({ id: folder.id, name: folder.name, recursive: folder.recursive === true })
    }
  }
  return { imageSource: imageSource === 'folder' ? 'folder' : 'manual', imageFolders: result }
}

const scanInterval = 5 * 60 * 1000
const imageName = /\.(?:jpe?g|png|webp|avif|gif|bmp)$/i
const withLock = (name, action) => navigator.locks.request('youran-wallpaper-' + name, action)
const writeDirectly = (write) => write()
const permissionOf = (handle) => handle.queryPermission({ mode: 'read' }).catch(() => 'denied')
const canRead = async (handle) => (await permissionOf(handle)) === 'granted'

export const scanImages = async (directory, recursive, prefix = '', paths = []) => {
  for await (const entry of directory.values()) {
    if (entry.kind === 'file' && imageName.test(entry.name)) paths.push(prefix + entry.name)
    if (recursive && entry.kind === 'directory') {
      // 扫描时子目录可能已被移动，继续处理同级目录。
      await scanImages(entry, true, prefix + entry.name + '/', paths).catch(() => {})
    }
  }
  return paths
}

const getFile = async (directory, path) => {
  const parts = path.split('/')
  const filename = parts.pop()
  for (const part of parts) directory = await directory.getDirectoryHandle(part)
  const handle = await directory.getFileHandle(filename)
  return handle.getFile()
}

const sameImage = (a, b) => a && b && a.id === b.id && a.path === b.path
const entryFor = (folders, row) => folders.find((folder) => folder.id === row.id && folder.recursive === row.recursive)

// 保留子目录的独立索引。父目录关闭递归或失去授权后，子目录可以立即参与抽取。
const coveredFolders = async (rows) => {
  const covered = new Map()
  for (const parent of rows) {
    if (!parent.recursive || covered.has(parent.id)) continue
    await Promise.all(rows.map(async (child) => {
      if (parent === child || covered.has(child.id)) return
      const path = await parent.handle.resolve(child.handle).catch(() => null)
      if (path?.length) covered.set(child.id, { id: parent.id, prefix: path.join('/') + '/' })
    }))
  }
  return covered
}

// 刚开启父目录递归时，当前壁纸和上一张壁纸可能仍使用子目录的相对路径。
const rootImage = (image, covered) => {
  const parent = image && covered.get(image.id)
  return parent ? rootImage({ id: parent.id, path: parent.prefix + image.path }, covered) : image
}

const directoryExists = async (handle) => {
  const entries = handle.values()
  const readable = await entries.next().then(() => true, () => false)
  await entries.return?.()
  return readable
}

const pickPath = (groups) => {
  const total = groups.reduce((sum, group) => sum + group.fresh.length, 0)
  let index = Math.floor(Math.random() * total)
  for (const group of groups) {
    const { fresh } = group
    if (index < fresh.length) {
      const path = fresh[index]
      fresh[index] = fresh[fresh.length - 1]
      fresh.pop()
      return { group, path }
    }
    index -= fresh.length
  }
}

export const createWallpaperLibrary = (storage = wallpaperStorage, resize = resizeBgBlob, lock = withLock) => {
  const { read, write } = storage
  const catalog = async () => (await read('folders')) || []
  const update = (action) => lock('update', action)

  // 在同一把锁内检查重复、保存配置并提交目录事务，避免保存失败时留下无法移除的句柄。
  const link = (id, handle, commit = writeDirectly, isConfigured = () => true) => update(async () => {
    const rows = await catalog()
    const changes = { ['paths:' + id]: null, next: null }
    const folders = []
    for (const row of rows) {
      if (row.id === id) continue
      if (await handle.isSameEntry(row.handle)) {
        if (isConfigured(row.id)) return false
        // 旧版本可能只写入了句柄。重新添加同一目录时清除遗留索引。
        changes['paths:' + row.id] = null
      } else folders.push(row)
    }
    folders.push({ id, handle, token: crypto.randomUUID(), count: 0 })
    await commit(() => write({ ...changes, folders }))
    return true
  })

  const keepMatching = (matches, commit = writeDirectly) => update(async () => {
    const rows = await catalog()
    const kept = rows.filter(matches)
    const changes = { folders: kept, next: null, last: null }
    for (const row of rows) {
      if (!kept.includes(row)) changes['paths:' + row.id] = null
    }
    await commit(() => write(changes))
  })

  const retain = (folders) => keepMatching((row) => folders.some(({ id }) => row.id === id))
  const unlink = (id, commit) => keepMatching((row) => row.id !== id, commit)

  const inspect = async (folders) => {
    const rows = await catalog()
    const status = await Promise.all(folders.map(async (folder) => {
      const row = rows.find(({ id }) => id === folder.id)
      const permission = row && !row.missing && await permissionOf(row.handle)
      const linked = permission === 'granted'
      return {
        id: folder.id,
        linked,
        count: linked && entryFor(folders, row) ? row.count : 0,
        pending: permission === 'prompt' ? row.handle : null,
      }
    }))
    const covered = await coveredFolders(rows.filter((row) => status.some((item) => item.id === row.id && item.count)))
    return status.map((item) => covered.has(item.id) ? { ...item, covered: true, count: 0 } : item)
  }

  // 枚举目录期间不持有缓存锁，其他标签页仍能显示已有壁纸。
  const scan = (folders, force = false) => lock('scan', async () => {
    const rows = await catalog()
    for (const folder of folders) {
      const row = rows.find(({ id }) => id === folder.id)
      if (!row || (!force && entryFor(folders, row) && Date.now() - row.scannedAt < scanInterval)) continue
      if (!await canRead(row.handle)) continue
      const paths = await scanImages(row.handle, folder.recursive).catch(() => null)
      await update(async () => {
        const latest = await catalog()
        const current = latest.find((item) => item.token === row.token)
        if (!current) return
        Object.assign(current, { count: paths?.length || 0, scannedAt: Date.now(), recursive: folder.recursive, missing: !paths })
        await write({ folders: latest, ['paths:' + row.id]: paths, next: null })
      })
    }
  })

  // 优先消费上一页准备的图片。仍需确认权限和文件元数据，防止展示已删除或已替换的文件。
  const draw = (folders, displayed = null, prepare = false) => update(async () => {
    const [rows, next, previous] = await Promise.all([catalog(), read('next'), read('last')])
    if (prepare && next) return
    const indexed = rows.filter((row) => row.count && !row.missing && entryFor(folders, row))
    const readable = (await Promise.all(indexed.map(async (row) => await canRead(row.handle) ? row : null))).filter(Boolean)
    const covered = await coveredFolders(readable)
    const candidates = readable.filter((row) => !covered.has(row.id))
    const current = rootImage(displayed, covered)
    const last = rootImage(previous, covered)
    const onlyOne = candidates.length === 1 && candidates[0].count === 1
    if (next && (onlyOne || (!sameImage(next, current) && !sameImage(next, last)))) {
      const row = candidates.find(({ id }) => id === next.id)
      if (row) {
        const file = await getFile(row.handle, next.path).catch(() => null)
        if (file && file.lastModified === next.modified && file.size === next.size) {
          await write({ last: { id: next.id, path: next.path }, next: null })
          return next
        }
      }
    }

    const changes = {}
    const groups = []
    const repeats = []
    for (const row of candidates) {
      const paths = await read('paths:' + row.id)
      const group = { row, paths, fresh: [], invalid: new Set() }
      groups.push(group)
      for (const path of paths) {
        const image = { id: row.id, path }
        if (sameImage(image, current)) repeats.unshift({ group, path })
        else if (sameImage(image, last)) repeats.push({ group, path })
        else group.fresh.push(path)
      }
    }

    // 在所有剩余路径中等概率抽取，只有其他文件均不可用时才重复。
    let result = null
    while (!result) {
      const candidate = pickPath(groups) || repeats.pop()
      if (!candidate) break
      const { group, path } = candidate
      const { row, invalid } = group
      if (row.missing) continue
      const file = await getFile(row.handle, path).catch(() => null)
      const blob = file && await resize(file).catch(() => null)
      if (blob) {
        result = { id: row.id, path, modified: file.lastModified, size: file.size, blob }
        break
      }
      // 整个目录可能已被移动，避免把失效目录里的每张图片都读一遍。
      if (!file && !await directoryExists(row.handle)) {
        row.missing = true
        group.fresh.length = 0
      }
      invalid.add(path)
    }
    for (const { row, paths, invalid } of groups) {
      if (!invalid.size) continue
      const remaining = row.missing ? [] : paths.filter((path) => !invalid.has(path))
      changes['paths:' + row.id] = remaining
      row.count = remaining.length
      changes.folders = rows
    }
    changes.next = prepare ? result : null
    if (!prepare && result) changes.last = { id: result.id, path: result.path }
    await write(changes)
    return result
  })

  return { link, unlink, retain, inspect, scan, draw }
}

export const wallpaperLibrary = createWallpaperLibrary()

import { beforeEach, describe, expect, spyOn, test } from 'bun:test'
import { get, writable } from 'svelte/store'
import { wallpaperLibrary } from './wallpapers.js'

const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => storage.has(key) ? storage.get(key) : null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key),
}

const { collectSettings, detectImportData, importBackup } = await import('./dataTransfer.js')
const importSettingsData = async (settings) => (await importBackup({ settings })) !== null
const createStore = (initial) => {
  const { subscribe, set } = writable(initial)
  return { subscribe, setAll: set }
}

describe('备份结构校验', () => {
  test('拒绝错误的文件夹外观和站点图标字段，包括旧版数组和文件夹内的站点', () => {
    const folder = { type: 'folder', name: '收藏', items: [] }
    const site = { name: 'Example', url: 'example.com' }
    for (const invalid of [{ folderBgColor: 1234 }, { folderIconType: {} }, { folderCustomIcon: [] }, { folderShowBackground: 'false' }]) {
      const sites = [{ ...folder, ...invalid }]
      expect(detectImportData(sites)).toBeNull()
      expect(detectImportData({ version: '0.8.0', sites, settings: { theme: 'glass' } })).toBeNull()
    }
    for (const invalid of [{ customIcon: {} }, { customIconDark: 42 }, { iconSource: [] }, { iconRadius: {} }]) {
      const items = [{ ...site, ...invalid }]
      expect(detectImportData(items)).toBeNull()
      expect(detectImportData([{ ...folder, items }])).toBeNull()
    }
  })

  test('同时导入站点和设置时先拒绝异常站点，避免提前覆盖设置', () => {
    const backup = { version: '0.7.0', type: 'all', settings: { theme: 'glass' } }
    for (const sites of [{}, null, 'bad', [null], [{ type: 'folder', name: '相册', items: {} }]]) {
      expect(detectImportData({ ...backup, sites })).toBeNull()
    }
    expect(detectImportData({ ...backup, type: 'legacy', sites: [] })).toBeNull()
    expect(detectImportData({ ...backup, sites: [{ name: 'A', url: 'https://a.com', clickCount: {} }] })).toBeNull()
    expect(detectImportData({ ...backup, settings: [] })).toBeNull()
    expect(detectImportData({ ...backup, settings: { bgConfig: [] } })).toBeNull()
    expect(detectImportData({ ...backup, settings: { bgConfig: { imageFolders: {} } } })).toBeNull()
  })

  test('保留旧版数组、空站点列表、仅设置及混合备份的兼容性', () => {
    const sites = [{ name: 'A', url: 'https://a.com' }]
    const settings = { theme: 'glass' }
    expect(detectImportData(sites)?.type).toBe('legacy')
    expect(detectImportData({ version: '0.7.0', sites: [] })?.hasSites).toBe(true)
    expect(detectImportData({ version: '0.7.0', settings })?.hasSettings).toBe(true)
    expect(detectImportData({ version: '0.7.0', sites, settings })).toMatchObject({ hasSites: true, hasSettings: true })
  })
})

describe('settings export', () => {
  beforeEach(() => storage.clear())

  test('壁纸目录只备份标识、名称和递归选项，旧备份默认手动添加', async () => {
    const folder = { id: 'wall', name: '风景', recursive: true }
    const config = { type: 'image', imageSource: 'folder', imageFolders: [{ ...folder, handle: {}, paths: ['a.jpg'] }] }
    localStorage.setItem('newtab_bg', JSON.stringify(config))
    expect(collectSettings().bgConfig.imageFolders).toEqual([folder])
    await importSettingsData({ bgConfig: config })
    expect(JSON.parse(localStorage.getItem('newtab_bg')).imageFolders).toEqual([folder])
    await importSettingsData({ bgConfig: { type: 'image', imageId: 3 } })
    expect(collectSettings().bgConfig).toEqual({ type: 'image', imageId: 3, imageSource: 'manual', imageFolders: [] })
  })

  test('includes glass and bubble theme configuration', () => {
    const glassConfig = { cols: 3 }
    const bubbleConfig = { layout: 'random', size: 96 }
    localStorage.setItem('newtab_glass', JSON.stringify(glassConfig))
    localStorage.setItem('newtab_bubble', JSON.stringify(bubbleConfig))

    expect(collectSettings()).toMatchObject({ glassConfig, bubbleConfig })
  })

  test('imports glass and bubble theme configuration', async () => {
    const glassConfig = { cols: 4 }
    const bubbleConfig = { layout: 'fixed', size: 108 }

    expect(await importSettingsData({ glassConfig, bubbleConfig })).toBe(true)

    expect(JSON.parse(localStorage.getItem('newtab_glass'))).toEqual(glassConfig)
    expect(JSON.parse(localStorage.getItem('newtab_bubble'))).toEqual(bubbleConfig)
  })

  test.each(['newtab_theme', 'newtab_bg', 'newtab_sites', 'newtab_clicks'])('%s 写入失败时回滚整份导入，重试成功后才清理壁纸关联', async (failedKey) => {
    const before = { window: globalThis.window, indexedDB: globalThis.indexedDB, locks: navigator.locks }
    globalThis.window = { showDirectoryPicker: () => {} }
    globalThis.indexedDB = {}
    navigator.locks = {}
    const retain = spyOn(wallpaperLibrary, 'retain').mockResolvedValue(undefined)
    const original = { imageSource: 'folder', imageFolders: [{ id: 'a', name: '相册' }] }
    localStorage.setItem('newtab_bg', JSON.stringify(original))
    const settings = { theme: 'glass', bgConfig: { type: 'solid' } }
    const existing = [{ id: 'site', name: 'A', url: 'https://example.com' }]
    const sites = createStore(existing)
    const clicks = createStore({ site: 2 })
    localStorage.setItem('newtab_sites', JSON.stringify(existing))
    localStorage.setItem('newtab_clicks', JSON.stringify(get(clicks)))
    const siteItems = [{ ...existing[0], clickCount: 8 }, { name: 'B', url: 'b.example' }]
    const run = () => importBackup({ settings, siteItems }, sites, clicks)
    const save = localStorage.setItem
    const write = spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
      if (key === failedKey) throw Error('quota')
      save(key, value)
    })
    try {
      expect(await run()).toBeNull()
      expect(retain).not.toHaveBeenCalled()
      expect(get(sites)).toEqual(existing)
      expect(get(clicks)).toEqual({ site: 2 })
      expect(JSON.parse(localStorage.getItem('newtab_sites'))).toEqual(existing)
      expect(JSON.parse(localStorage.getItem('newtab_clicks'))).toEqual({ site: 2 })
      expect(JSON.parse(localStorage.getItem('newtab_bg'))).toEqual(original)
      expect(storage.has('newtab_theme')).toBe(false)
      write.mockImplementation(save)
      expect(await run()).toBe(2)
      expect(get(sites)).toHaveLength(2)
      expect(get(clicks)).toEqual({ site: 8 })
      expect(JSON.parse(localStorage.getItem('newtab_sites'))).toEqual(get(sites))
      expect(JSON.parse(localStorage.getItem('newtab_clicks'))).toEqual(get(clicks))
      expect(retain).toHaveBeenCalledTimes(1)
      expect(retain).toHaveBeenCalledWith([])
    } finally {
      write.mockRestore()
      retain.mockRestore()
      globalThis.window = before.window
      globalThis.indexedDB = before.indexedDB
      navigator.locks = before.locks
    }
  })

  test('回滚失败的导入时保留其他标签页刚写入的值', async () => {
    localStorage.setItem('newtab_theme', JSON.stringify('minimal'))
    const save = localStorage.setItem
    const write = spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
      if (key === 'newtab_mode') {
        save('newtab_theme', JSON.stringify('pixel'))
        throw Error('quota')
      }
      save(key, value)
    })
    try {
      expect(await importSettingsData({ mode: 'dark', theme: 'glass' })).toBe(false)
      expect(collectSettings().theme).toBe('pixel')
    } finally {
      write.mockRestore()
    }
  })

  test('目录清理期间等待写入，清理失败不报告成功或覆盖设置', async () => {
    const before = { window: globalThis.window, indexedDB: globalThis.indexedDB, locks: navigator.locks }
    globalThis.window = { showDirectoryPicker: () => {} }
    globalThis.indexedDB = {}
    navigator.locks = {}
    const cleanup = Promise.withResolvers()
    const retain = spyOn(wallpaperLibrary, 'retain').mockReturnValue(cleanup.promise)
    const original = { imageFolders: [{ id: 'a', name: '相册' }] }
    localStorage.setItem('newtab_bg', JSON.stringify(original))
    const settings = { theme: 'glass', bgConfig: { type: 'solid' } }
    try {
      let finished = false
      const pending = importSettingsData(settings).finally(() => finished = true)
      await Bun.sleep(0)
      expect(finished).toBe(false)
      expect(retain).toHaveBeenCalledWith([])
      cleanup.reject(new Error('IndexedDB unavailable'))
      expect(await pending).toBe(false)
      expect(JSON.parse(localStorage.getItem('newtab_bg'))).toEqual(original)
      expect(storage.has('newtab_theme')).toBe(false)
      retain.mockResolvedValue(undefined)
      expect(await importSettingsData(settings)).toBe(true)
      expect(collectSettings().bgConfig.type).toBe('solid')
    } finally {
      retain.mockRestore()
      globalThis.window = before.window
      globalThis.indexedDB = before.indexedDB
      navigator.locks = before.locks
    }
  })

  test('设置写入失败时返回失败，重试成功后才报告成功', async () => {
    const write = spyOn(localStorage, 'setItem').mockImplementationOnce(() => { throw Error('quota') })
    expect(await importSettingsData({ mode: 'dark' })).toBe(false)
    write.mockRestore()
    expect(await importSettingsData({ mode: 'dark' })).toBe(true)
    expect(collectSettings().mode).toBe('dark')
  })
})

const { compareVersions, isImportVersionSupported } = await import('./dataTransfer.js')

describe('import version check', () => {
  test('compares versions numerically', () => {
    expect(compareVersions('0.10.0', '0.9.9')).toBeGreaterThan(0)
    expect(compareVersions('0.4.2', '0.5.0')).toBeLessThan(0)
    expect(compareVersions('1.0', '1.0.0')).toBe(0)
  })

  test('accepts files from the same or an older version', () => {
    expect(isImportVersionSupported('0.5.0', '0.5.0')).toBe(true)
    expect(isImportVersionSupported('0.4.2', '0.5.0')).toBe(true)
    expect(isImportVersionSupported('0.1.0', '0.5.0')).toBe(true)
  })

  test('rejects files from a newer version or without a version', () => {
    expect(isImportVersionSupported('0.5.1', '0.5.0')).toBe(false)
    expect(isImportVersionSupported('1.0.0', '0.5.0')).toBe(false)
    expect(isImportVersionSupported('', '0.5.0')).toBe(false)
    expect(isImportVersionSupported(undefined, '0.5.0')).toBe(false)
  })
})

const { collectSites, deduplicateSitesData } = await import('./dataTransfer.js')

describe('site transfer and deduplication', () => {
  beforeEach(() => storage.clear())

  test('round-trips folder appearance including the stack icon', async () => {
    const folder = {
      id: 'f', type: 'folder', name: 'Work', folderBgColor: '#123456', folderShowBackground: false,
      folderRadius: 30, folderIconScale: 64, folderIconType: 'stack', folderCustomIcon: '',
      items: [{ id: 'a', name: 'A', url: 'https://a.com', iconSource: 'auto' }],
    }
    const exported = JSON.parse(JSON.stringify(collectSites([folder], {})))
    const store = createStore([])
    await importBackup({ siteItems: exported }, store, createStore({}))

    expect(get(store)[0]).toMatchObject({
      type: 'folder', name: 'Work', folderBgColor: '#123456', folderShowBackground: false,
      folderRadius: 30, folderIconScale: 64, folderIconType: 'stack', folderCustomIcon: '',
    })
    expect(get(store)[0].items).toMatchObject([{ name: 'A', url: 'https://a.com' }])
  })

  test('imports folders exported by older versions with defaults', async () => {
    const store = createStore([])
    await importBackup({ siteItems: [{ type: 'folder', name: 'Old', folderBgColor: '#d7b55a', folderRadius: 24, folderIconType: 'briefcase', folderCustomIcon: '', items: [] }] }, store, createStore({}))

    expect(get(store)[0]).toMatchObject({ folderShowBackground: true, folderIconScale: 78, folderIconType: 'briefcase' })
  })

  test('deduplicates existing and imported sites by name and address without reducing clicks', async () => {
    const site = { name: 'A', url: 'https://example.com' }
    const existing = [{ ...site, id: 'a' }, { ...site, id: 'duplicate', url: 'https://EXAMPLE.COM/' }]
    const imported = [
      { ...site, url: 'HTTPS://example.com', clickCount: 12 },
      { ...site, url: 'example.com/', clickCount: 2 },
      { ...site, url: 'https://example.com/Docs' },
      { ...site, url: 'https://example.com/docs' },
      { ...site, name: 'Alias', clickCount: 4 },
    ]
    const store = createStore(existing)
    const clicks = createStore({ a: 5, duplicate: 20 })

    expect(await importBackup({ siteItems: imported }, store, clicks)).toBe(4)
    const merged = get(store)
    expect(merged).toMatchObject([
      { id: 'a', name: 'A', url: 'https://example.com/' },
      imported[2],
      imported[3],
      { name: 'Alias', url: site.url },
    ])
    expect(merged).toHaveLength(4)
    expect(get(clicks)[merged[0].id]).toBe(20)
    expect(get(clicks)[merged[3].id]).toBe(4)

    await importBackup({ siteItems: imported }, store, clicks)
    expect(get(store)).toEqual(merged)
    expect(get(clicks)[merged[0].id]).toBe(20)
  })

  test('merges same-name folders and deduplicates their children independently', async () => {
    const site = { name: 'Docs', url: 'https://example.com/docs' }
    const folder = { type: 'folder', name: 'Work' }
    const existing = [
      { ...folder, id: 'work', folderIconType: 'stack', items: [{ ...site, id: 'docs' }] },
      { ...folder, id: 'other', name: 'Other', items: [{ ...site, id: 'other-docs' }] },
      { ...folder, id: 'work-duplicate', items: [
        { ...site, id: 'docs-duplicate' },
        { id: 'local', name: 'Local', url: 'https://local.example' },
      ] },
    ]
    const imported = [
      { ...folder, folderIconType: 'grid', items: [{ ...site, clickCount: 25 }] },
      { ...folder, name: ' Work ', items: [
        { ...site, clickCount: 2 },
        { name: 'New', url: 'https://new.example' },
      ] },
    ]
    const store = createStore(existing)
    const clicks = createStore({ docs: 3, 'docs-duplicate': 10, 'other-docs': 7 })

    expect(await importBackup({ siteItems: imported }, store, clicks)).toBe(2)
    const merged = get(store)
    expect(merged.map((item) => item.id)).toEqual(['work', 'other'])
    expect(merged[0].folderIconType).toBe('stack')
    expect(merged[0].items.map((item) => item.name)).toEqual(['Docs', 'Local', 'New'])
    expect(merged[0].items[0].id).toBe('docs')
    expect(merged[1]).toEqual(existing[1])
    expect(get(clicks)).toMatchObject({ docs: 25, 'other-docs': 7 })
  })

  test('merges three copies of a folder from a backup and keeps the highest click count', async () => {
    const folder = { type: 'folder', name: 'Work' }
    const site = { name: 'Docs', url: 'https://example.com/docs' }
    const issues = { name: 'Issues', url: 'https://example.com/issues' }
    const wiki = { name: 'Wiki', url: 'https://example.com/wiki' }
    const imported = [
      { ...folder, items: [{ ...site, clickCount: 3 }, { ...site, clickCount: 2 }] },
      { ...folder, items: [{ ...site, clickCount: 8 }, issues] },
      { ...folder, items: [{ ...site, clickCount: 5 }, wiki] },
    ]
    const store = createStore([])
    const clicks = createStore({})

    expect(await importBackup({ siteItems: imported }, store, clicks)).toBe(3)
    expect(collectSites(get(store), get(clicks))).toMatchObject([
      { ...folder, items: [{ ...site, clickCount: 8 }, issues, wiki] },
    ])
  })

  test('deduplicates three copies of saved sites and folders in one pass', () => {
    const site = { name: 'Docs', url: 'https://example.com' }
    const folder = { type: 'folder', name: 'Work' }
    const primary = { ...site, id: 'main' }
    const workDocs = { ...site, id: 'work-docs' }
    const work = { ...folder, id: 'work', folderIconType: 'stack', items: [workDocs] }
    const extra = { id: 'extra', name: 'Extra', url: 'https://extra.example' }
    const wiki = { id: 'wiki', name: 'Wiki', url: 'https://wiki.example' }
    const store = createStore([
      primary,
      work,
      { ...site, id: 'main-copy', url: 'https://EXAMPLE.COM/' },
      { ...folder, id: 'work-copy', items: [{ ...site, id: 'work-docs-copy' }, extra] },
      { ...site, id: 'main-third' },
      { ...folder, id: 'work-third', items: [{ ...site, id: 'work-docs-third' }, wiki] },
    ])
    const clicks = createStore({
      main: 2, 'main-copy': 18, 'main-third': 7,
      'work-docs': 5, 'work-docs-copy': 12, 'work-docs-third': 24,
    })

    expect(deduplicateSitesData(store, clicks)).toBe(true)
    const merged = get(store)
    const mergedClicks = get(clicks)
    expect(merged).toEqual([primary, { ...work, items: [workDocs, extra, wiki] }])
    expect(mergedClicks).toMatchObject({ main: 18, 'work-docs': 24 })

    expect(deduplicateSitesData(store, clicks)).toBe(false)
    expect(get(store)).toBe(merged)
    expect(get(clicks)).toBe(mergedClicks)
  })
})

describe('import site items', () => {
  test('migrates briefcase folders only for files older than 0.5.0', async () => {
    const { getImportSiteItems } = await import('./dataTransfer.js')
    const sites = [{ type: 'folder', name: 'F', folderIconType: 'briefcase', items: [] }]
    expect(getImportSiteItems({ type: 'all', version: '0.4.2', data: { sites } })[0].folderIconType).toBe('grid')
    expect(getImportSiteItems({ type: 'legacy', version: null, data: sites })[0].folderIconType).toBe('grid')
    expect(getImportSiteItems({ type: 'all', version: '0.5.0', data: { sites } })[0].folderIconType).toBe('briefcase')
  })
})

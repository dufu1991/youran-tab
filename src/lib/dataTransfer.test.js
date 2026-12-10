import { beforeEach, describe, expect, test } from 'bun:test'
import { get, writable } from 'svelte/store'

const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => storage.has(key) ? storage.get(key) : null,
  setItem: (key, value) => storage.set(key, String(value)),
}

const { collectSettings, importSettingsData } = await import('./dataTransfer.js')

describe('settings export', () => {
  beforeEach(() => storage.clear())

  test('includes glass and bubble theme configuration', () => {
    const glassConfig = { cols: 3 }
    const bubbleConfig = { layout: 'random', size: 96 }
    localStorage.setItem('newtab_glass', JSON.stringify(glassConfig))
    localStorage.setItem('newtab_bubble', JSON.stringify(bubbleConfig))

    expect(collectSettings()).toMatchObject({ glassConfig, bubbleConfig })
  })

  test('imports glass and bubble theme configuration', () => {
    const glassConfig = { cols: 4 }
    const bubbleConfig = { layout: 'fixed', size: 108 }

    importSettingsData({ glassConfig, bubbleConfig })

    expect(JSON.parse(localStorage.getItem('newtab_glass'))).toEqual(glassConfig)
    expect(JSON.parse(localStorage.getItem('newtab_bubble'))).toEqual(bubbleConfig)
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

const { collectSites, deduplicateSitesData, importSitesData } = await import('./dataTransfer.js')

describe('site transfer and deduplication', () => {
  const createStore = (initial) => {
    const { subscribe, set } = writable(initial)
    return { subscribe, setAll: set }
  }

  test('round-trips folder appearance including the stack icon', () => {
    const folder = {
      id: 'f', type: 'folder', name: 'Work', folderBgColor: '#123456', folderShowBackground: false,
      folderRadius: 30, folderIconScale: 64, folderIconType: 'stack', folderCustomIcon: '',
      items: [{ id: 'a', name: 'A', url: 'https://a.com', iconSource: 'auto' }],
    }
    const exported = JSON.parse(JSON.stringify(collectSites([folder], {})))
    const store = createStore([])
    importSitesData(exported, store, [], createStore({}))

    expect(get(store)[0]).toMatchObject({
      type: 'folder', name: 'Work', folderBgColor: '#123456', folderShowBackground: false,
      folderRadius: 30, folderIconScale: 64, folderIconType: 'stack', folderCustomIcon: '',
    })
    expect(get(store)[0].items).toMatchObject([{ name: 'A', url: 'https://a.com' }])
  })

  test('imports folders exported by older versions with defaults', () => {
    const store = createStore([])
    importSitesData([{ type: 'folder', name: 'Old', folderBgColor: '#d7b55a', folderRadius: 24, folderIconType: 'briefcase', folderCustomIcon: '', items: [] }], store, [], createStore({}))

    expect(get(store)[0]).toMatchObject({ folderShowBackground: true, folderIconScale: 78, folderIconType: 'briefcase' })
  })

  test('deduplicates existing and imported sites by name and address without reducing clicks', () => {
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

    expect(importSitesData(imported, store, existing, clicks)).toBe(4)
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

    importSitesData(imported, store, merged, clicks)
    expect(get(store)).toEqual(merged)
    expect(get(clicks)[merged[0].id]).toBe(20)
  })

  test('merges same-name folders and deduplicates their children independently', () => {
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

    expect(importSitesData(imported, store, existing, clicks)).toBe(2)
    const merged = get(store)
    expect(merged.map((item) => item.id)).toEqual(['work', 'other'])
    expect(merged[0].folderIconType).toBe('stack')
    expect(merged[0].items.map((item) => item.name)).toEqual(['Docs', 'Local', 'New'])
    expect(merged[0].items[0].id).toBe('docs')
    expect(merged[1]).toEqual(existing[1])
    expect(get(clicks)).toMatchObject({ docs: 25, 'other-docs': 7 })
  })

  test('merges three copies of a folder from a backup and keeps the highest click count', () => {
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

    expect(importSitesData(imported, store, [], clicks)).toBe(3)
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

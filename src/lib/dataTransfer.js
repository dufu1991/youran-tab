import { get } from 'svelte/store'
import { DEFAULT_FOLDER_ICON_TYPE, cloneEntry, createFolderEntry, getFolderSites, isFolderItem } from './folders.js'
import { getAppVersion } from './appInfo.js'
import { getItem, hasItem, setItem } from './storage.js'
import { FOLDER_ICON_MIGRATION_VERSION, migrateFolderIconsToDefault } from './configMigrations.js'

const SETTINGS_KEYS = {
  newtab_theme: 'theme',
  newtab_mode: 'mode',
  newtab_show_search: 'showSearchBar',
  newtab_show_title: 'showSiteTitle',
  newtab_align: 'themeAlign',
  newtab_default: 'defaultConfig',
  newtab_terminal: 'terminalConfig',
  newtab_bento: 'bentoConfig',
  newtab_glass: 'glassConfig',
  newtab_bubble: 'bubbleConfig',
  newtab_solids: 'solidPresets',
  newtab_gradients: 'gradientPresets',
  newtab_dynamics: 'dynamicPresets',
  newtab_bg: 'bgConfig',
  newtab_search: 'searchConfig',
  newtab_locale: 'locale',
}

export const collectSettings = () => {
  const settings = {}
  for (const [storageKey, exportKey] of Object.entries(SETTINGS_KEYS)) {
    if (hasItem(storageKey)) settings[exportKey] = getItem(storageKey)
  }
  return settings
}

export const buildExportData = (type, sitesArray, clickCountsObj) => {
  const data = { version: getAppVersion(), type }
  if (type === 'sites' || type === 'all') {
    data.sites = collectSites(sitesArray, clickCountsObj)
  }
  if (type === 'settings' || type === 'all') {
    data.settings = collectSettings()
  }
  return data
}

export const downloadJson = (data, filename) => {
  const json = JSON.stringify(data)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const collectSites = (sitesArray, clickCountsObj) => {
  return sitesArray.map((site) => {
    if (isFolderItem(site)) {
      return {
        type: 'folder',
        name: site.name,
        folderBgColor: site.folderBgColor,
        folderShowBackground: site.folderShowBackground,
        folderRadius: site.folderRadius,
        folderIconScale: site.folderIconScale,
        folderIconType: site.folderIconType || DEFAULT_FOLDER_ICON_TYPE,
        folderCustomIcon: site.folderCustomIcon || '',
        items: collectSites(getFolderSites(site), clickCountsObj),
      }
    }
    const item = {
      name: site.name,
      url: site.url,
      iconSource: site.iconSource || 'auto',
    }
    if (site.iconRadius != null) item.iconRadius = site.iconRadius
    if (site.customIcon) item.customIcon = site.customIcon
    if (site.customIconDark) item.customIconDark = site.customIconDark
    if (clickCountsObj[site.id]) item.clickCount = clickCountsObj[site.id]
    return item
  })
}

export const detectImportData = (parsed) => {
  if (Array.isArray(parsed)) {
    return { type: 'legacy', hasSites: true, hasSettings: false, version: null, data: parsed }
  }
  if (parsed && typeof parsed === 'object' && parsed.version) {
    return {
      type: parsed.type || 'all',
      hasSites: !!parsed.sites,
      hasSettings: !!parsed.settings,
      version: parsed.version,
      data: parsed,
    }
  }
  return null
}

const parseVersion = (version) => String(version).split('.').map((part) => Number.parseInt(part, 10) || 0)

// 比较两个 x.y.z 版本号，a 较新返回正数，较旧返回负数，相同返回 0
export const compareVersions = (a, b) => {
  const left = parseVersion(a)
  const right = parseVersion(b)
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const diff = (left[i] || 0) - (right[i] || 0)
    if (diff !== 0) return diff
  }
  return 0
}

// 允许导入同版本或旧版本导出的文件；更新版本的文件可能包含当前版本不认识的数据，拒绝导入
export const isImportVersionSupported = (importVersion, currentVersion = getAppVersion()) => {
  if (!importVersion) return false
  return compareVersions(importVersion, currentVersion) <= 0
}

export const getCurrentVersion = () => {
  return getAppVersion()
}

const normalizeUrl = (url) => (URL.canParse(url) ? new URL(url).href : url)

// 取出导入文件里的站点；0.5.0 之前导出的文件同样把公文包文件夹图标改为宫格，与本地数据的迁移保持一致
export const getImportSiteItems = (detected) => {
  const siteItems = detected.type === 'legacy' ? detected.data : detected.data.sites
  const isBeforeNewDefault = !detected.version || compareVersions(detected.version, FOLDER_ICON_MIGRATION_VERSION) < 0
  return isBeforeNewDefault ? migrateFolderIconsToDefault(siteItems) : siteItems
}

const createImportLevel = () => ({ items: [], folders: new Map(), sites: new Map() })

const mergeSitesData = (siteItems, sitesStore, existingSites, clickCountsStore) => {
  const existingClicks = get(clickCountsStore)
  const clickUpdates = new Map()
  const importedSites = new Set()
  let mergedDuplicates = false

  const mergeItems = (items, level, fromImport) => {
    for (const item of items) {
      const name = item?.name
      const isFolder = isFolderItem(item)
      const address = typeof item?.url === 'string' ? item.url.trim() : ''
      if (typeof name !== 'string' || !name.trim() || (!isFolder && !address)) {
        if (!fromImport) level.items.push(cloneEntry(item))
        continue
      }

      if (isFolder) {
        const folderName = name.trim()
        let children = level.folders.get(folderName)
        if (!children) {
          children = createImportLevel()
          level.folders.set(folderName, children)
          const folder = fromImport ? createFolderEntry({ ...item, items: [] }) : item
          level.items.push({ ...folder, items: children.items })
        } else {
          mergedDuplicates = true
        }
        mergeItems(getFolderSites(item), children, fromImport)
        continue
      }

      const url = /^https?:\/\//i.test(address) ? address : 'https://' + address
      const key = JSON.stringify([name, normalizeUrl(url)])
      let site = level.sites.get(key)
      if (!site) {
        site = fromImport ? { id: crypto.randomUUID() } : { ...item }
        level.sites.set(key, site)
        level.items.push(site)
      } else {
        mergedDuplicates = true
      }

      if (fromImport) {
        site.name = name
        site.url = url
        if (item.iconSource) site.iconSource = item.iconSource
        if (item.iconRadius != null) site.iconRadius = item.iconRadius
        if (item.customIcon) site.customIcon = item.customIcon
        if (item.customIconDark) site.customIconDark = item.customIconDark
        importedSites.add(site)
      }

      const count = Number(fromImport ? item.clickCount : existingClicks[item.id])
      const keptCount = clickUpdates.get(site.id) ?? (Number(existingClicks[site.id]) || 0)
      if (Number.isFinite(count) && count > keptCount) clickUpdates.set(site.id, count)
    }
  }

  const root = createImportLevel()
  mergeItems(existingSites, root, false)
  mergeItems(siteItems, root, true)

  if (clickUpdates.size > 0) clickCountsStore.setAll({ ...existingClicks, ...Object.fromEntries(clickUpdates) })
  if (siteItems.length > 0 || mergedDuplicates) sitesStore.setAll(root.items)
  return { importedCount: importedSites.size, mergedDuplicates }
}

export const importSitesData = (siteItems, sitesStore, existingSites, clickCountsStore) => (
  mergeSitesData(siteItems, sitesStore, existingSites, clickCountsStore).importedCount
)

export const deduplicateSitesData = (sitesStore, clickCountsStore) => (
  mergeSitesData([], sitesStore, get(sitesStore), clickCountsStore).mergedDuplicates
)

// 返回写入完成的 Promise，刷新页面前需要等待，扩展存储是异步写入的
export const importSettingsData = (settings) => {
  const reverseMap = {}
  for (const [storageKey, exportKey] of Object.entries(SETTINGS_KEYS)) {
    reverseMap[exportKey] = storageKey
  }
  const writes = Object.entries(settings)
    .filter(([key]) => reverseMap[key])
    .map(([key, value]) => setItem(reverseMap[key], value))
  return Promise.all(writes)
}

export const getExportFilename = (type) => {
  const suffix = type === 'all' ? '' : `-${type}`
  return `youran-tab${suffix}-v${getAppVersion()}.json`
}

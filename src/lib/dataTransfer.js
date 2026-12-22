import { get } from 'svelte/store'
import { normalizeImageSettings, supportsWallpaperFolders, wallpaperLibrary } from './wallpapers.js'
import { DEFAULT_FOLDER_ICON_TYPE, cloneEntry, createFolderEntry, getFolderSites, isFolderItem } from './folders.js'
import { getAppVersion } from './appInfo.js'
import { STORAGE_KEY_CLICKS, STORAGE_KEY_SITES, getItem, hasItem, saveChanges } from './storage.js'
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

const portableBackground = (config) => ({
  ...config,
  ...normalizeImageSettings(config),
})

export const collectSettings = () => {
  const settings = {}
  for (const [storageKey, exportKey] of Object.entries(SETTINGS_KEYS)) {
    if (hasItem(storageKey)) settings[exportKey] = getItem(storageKey)
  }
  if (settings.bgConfig) settings.bgConfig = portableBackground(settings.bgConfig)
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

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const hasText = (value) => typeof value === 'string' && !!value.trim()
const isOptionalNumber = (value) => value == null || Number.isFinite(value) || (hasText(value) && Number.isFinite(Number(value)))
const isOptionalString = (value) => value == null || typeof value === 'string'
const isSite = (item) => isRecord(item) && !isFolderItem(item) && hasText(item.name) && hasText(item.url)
  && isOptionalNumber(item.clickCount) && isOptionalNumber(item.iconRadius)
  && isOptionalString(item.iconSource) && isOptionalString(item.customIcon) && isOptionalString(item.customIconDark)
const isSiteList = (items) => Array.isArray(items) && items.every((item) => (
  isFolderItem(item)
    ? hasText(item.name) && isOptionalNumber(item.folderRadius) && isOptionalNumber(item.folderIconScale)
      && isOptionalString(item.folderBgColor) && isOptionalString(item.folderIconType) && isOptionalString(item.folderCustomIcon)
      && (item.folderShowBackground == null || typeof item.folderShowBackground === 'boolean')
      && Array.isArray(item.items) && item.items.every(isSite)
    : isSite(item)
))

const isSettings = (settings) => {
  if (!isRecord(settings)) return false
  if (!Object.hasOwn(settings, 'bgConfig')) return true
  const config = settings.bgConfig
  if (!isRecord(config)) return false
  if (!Object.hasOwn(config, 'imageFolders')) return true
  return Array.isArray(config.imageFolders) && config.imageFolders.every((folder) => (
    isRecord(folder) && hasText(folder.id) && typeof folder.name === 'string'
  ))
}

// 弹窗和终端共用入口，在写入任何设置之前校验整个备份。
export const detectImportData = (parsed) => {
  if (Array.isArray(parsed)) {
    if (!isSiteList(parsed)) return null
    return { type: 'legacy', hasSites: true, hasSettings: false, version: null, data: parsed }
  }
  if (!isRecord(parsed) || !hasText(parsed.version) || parsed.type === 'legacy') return null
  const hasSites = Object.hasOwn(parsed, 'sites')
  const hasSettings = Object.hasOwn(parsed, 'settings')
  if (!hasSites && !hasSettings) return null
  if (hasSites && !isSiteList(parsed.sites)) return null
  if (hasSettings && !isSettings(parsed.settings)) return null
  return { type: parsed.type || 'all', hasSites, hasSettings, version: parsed.version, data: parsed }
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

const mergeSitesData = (siteItems, existingSites, existingClicks) => {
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

  const clicks = clickUpdates.size ? { ...existingClicks, ...Object.fromEntries(clickUpdates) } : null
  const items = siteItems.length || mergedDuplicates ? root.items : null
  return { items, clicks, importedCount: importedSites.size, mergedDuplicates }
}

export const deduplicateSitesData = (sitesStore, clickCountsStore) => {
  const { items, clicks, mergedDuplicates } = mergeSitesData([], get(sitesStore), get(clickCountsStore))
  if (clicks) clickCountsStore.setAll(clicks)
  if (items) sitesStore.setAll(items)
  return mergedDuplicates
}

// 弹窗和终端共用。先计算合并结果，整份备份保存成功后再更新当前页面。返回 null 表示失败。
export const importBackup = async ({ siteItems, settings = {} }, sitesStore, clickCountsStore) => {
  if (!isSettings(settings) || (siteItems !== undefined && !isSiteList(siteItems))) return null
  const changes = {}
  for (const [key, field] of Object.entries(SETTINGS_KEYS)) {
    if (!Object.hasOwn(settings, field)) continue
    changes[key] = field === 'bgConfig' ? portableBackground(settings.bgConfig) : settings[field]
  }
  const merged = siteItems && mergeSitesData(siteItems, get(sitesStore), get(clickCountsStore))
  if (merged?.items) changes[STORAGE_KEY_SITES] = merged.items
  if (merged?.clicks) changes[STORAGE_KEY_CLICKS] = merged.clicks

  const cleanup = changes.newtab_bg && getItem('newtab_bg')?.imageFolders?.length && supportsWallpaperFolders()
    ? () => wallpaperLibrary.retain(changes.newtab_bg.imageFolders)
    : null
  if (!await saveChanges(changes, cleanup)) return null
  if (merged?.clicks) clickCountsStore.setAll(getItem(STORAGE_KEY_CLICKS))
  if (merged?.items) sitesStore.setAll(getItem(STORAGE_KEY_SITES))
  return merged?.importedCount ?? 0
}

export const getExportFilename = (type) => {
  const suffix = type === 'all' ? '' : `-${type}`
  return `youran-tab${suffix}-v${getAppVersion()}.json`
}

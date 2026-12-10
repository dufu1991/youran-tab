import { getCachedIconUrl, fetchAndCacheIcon } from './iconCache.js'
import { createLetterIcon, getHostname, getResolvedAutoIcon, resolveAutoIcon } from './autoIcon.js'
import { remoteIconSources } from './faviconSources.js'
import { flattenSites } from './folders.js'
import { onlineIconConsent, requiresOnlineIconConsent } from './onlineIconConsent.js'

// 检测浏览器类型
const isEdge = /\bEdg\//.test(navigator.userAgent)

// 图标源定义
export const iconSources = {
  auto: { name: 'Auto' },
  ...remoteIconSources,
}

// 可选的在线源 key 列表
export const pickableSourceKeys = Object.keys(iconSources)

const getBrowserFavicon = (url, hostname) => {
  if (requiresOnlineIconConsent) {
    return remoteIconSources.google.getUrl(hostname)
  }
  if (isEdge) {
    return `chrome-search://ntpicon/?size=48@2.000000x&url=${encodeURIComponent(url)}`
  }
  // MV3 使用 _favicon/ 路径，需要 manifest 中声明 favicon 权限
  return chrome.runtime.getURL(`_favicon/?pageUrl=${encodeURIComponent(url)}&size=128`)
}

export const getFaviconBySource = (url, source = 'auto') => {
  try {
    const u = new URL(url)
    if (Object.hasOwn(remoteIconSources, source)) return remoteIconSources[source].getUrl(u.hostname)
    return getBrowserFavicon(u.href, u.hostname)
  } catch {
    return ''
  }
}

export const getFaviconFallback = (url) => {
  try {
    const hostname = new URL(url).hostname
    return remoteIconSources.extractor.getUrl(hostname)
  } catch {
    return ''
  }
}

const isAutoSource = (site) => !site.iconSource || site.iconSource === 'auto'

// 站点当前应使用的远程图标地址：「自动」优先用已探测出的结果，还没探测时先用浏览器内置图标
const getSiteRemoteIcon = (site) => {
  if (isAutoSource(site)) return getResolvedAutoIcon(site.url) || getFaviconBySource(site.url, 'auto')
  return getFaviconBySource(site.url, site.iconSource)
}

const isLocalIconUrl = (src) => {
  if (/^(?:data:|blob:)/i.test(src)) return true
  const location = globalThis.location
  return location && URL.canParse(src, location.href) && new URL(src, location.href).origin === location.origin
}

export const resolveIconUrl = (src, online = !onlineIconConsent.signal()?.aborted) => {
  if (!src) return ''
  return getCachedIconUrl(src) || (online || isLocalIconUrl(src) ? src : '')
}

export const resolveSiteIcon = (site, dark = false, online = !onlineIconConsent.signal()?.aborted) => {
  const src = site.iconSource === 'custom'
    ? (dark && site.customIconDark) || site.customIcon
    : getSiteRemoteIcon(site)
  return resolveIconUrl(src, online) || (online ? '' : createLetterIcon(site.name, getHostname(site.url)))
}

export const handleIconError = (event, site) => {
  if (site.iconSource === 'custom') return
  const icon = event.currentTarget
  const fallback = resolveIconUrl(getFaviconFallback(site.url))
  const letter = createLetterIcon(site.name, getHostname(site.url))
  if (icon.src !== letter) icon.src = fallback && icon.src !== fallback ? fallback : letter
}

// img onload 回调：「自动」图标还没探测过时开始探测，探测完替换成更合适的图标；远程图标在后台缓存
const _caching = new Set()
export const handleIconLoad = (e, site) => {
  const signal = onlineIconConsent.signal()
  if (site.iconSource === 'custom' || signal?.aborted) return
  const img = e.currentTarget
  if (isAutoSource(site) && !getResolvedAutoIcon(site.url)) {
    resolveAutoIcon(site.url, site.name).then((resolved) => {
      if (resolved && img.isConnected && !signal?.aborted) img.src = resolveIconUrl(resolved)
    })
    return
  }
  const remoteUrl = getSiteRemoteIcon(site)
  if (!remoteUrl || !remoteUrl.startsWith('http') || getCachedIconUrl(remoteUrl) || _caching.has(remoteUrl)) return
  _caching.add(remoteUrl)
  fetchAndCacheIcon(remoteUrl).catch(() => {}).finally(() => _caching.delete(remoteUrl))
}

export const collectActiveIconUrls = (siteTree) => {
  const urls = new Set()
  for (const site of flattenSites(siteTree || [])) {
    if (site.iconSource === 'custom') {
      if (site.customIcon?.startsWith('http')) urls.add(site.customIcon)
      if (site.customIconDark?.startsWith('http')) urls.add(site.customIconDark)
      continue
    }
    const remoteUrl = getSiteRemoteIcon(site)
    if (remoteUrl.startsWith('http')) urls.add(remoteUrl)
    const fallbackUrl = getFaviconFallback(site.url)
    if (fallbackUrl.startsWith('http')) urls.add(fallbackUrl)
  }
  return urls
}

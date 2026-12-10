import { expect, test } from 'bun:test'
import { collectActiveIconUrls, getFaviconBySource, iconSources, pickableSourceKeys, resolveIconUrl, resolveSiteIcon } from './favicon.js'

test.each([
  ['faviconIm', 'Favicon.im', 'https://a.favicon.im/example.com?larger=true&throw-error-on-404=true'],
  ['favicondl', 'favicondl', 'https://favicondl.com/api/extract?url=example.com'],
])('uses %s in the editor preview and on saved sites', (iconSource, label, iconUrl) => {
  const url = 'https://example.com/docs?page=2#links'
  const site = { url, iconSource }

  expect(pickableSourceKeys).toContain(iconSource)
  expect(iconSources[iconSource].name).toBe(label)
  expect(getFaviconBySource(url, iconSource)).toBe(iconUrl)
  expect(resolveSiteIcon(site)).toBe(iconUrl)
  expect(collectActiveIconUrls([site]).has(iconUrl)).toBe(true)
})

test('blocks uncached online previews without consent and preserves local images', () => {
  expect(resolveIconUrl('https://example.com/favicon.ico', false)).toBe('')
  expect(resolveIconUrl('//example.com/favicon.ico', false)).toBe('')
  expect(resolveIconUrl('data:image/png;base64,example', false)).toBe('data:image/png;base64,example')
  expect(resolveSiteIcon({ name: 'Example', url: 'https://example.com', iconSource: 'favicondl' }, false, false))
    .toStartWith('data:image/svg+xml')
  expect(resolveSiteIcon({ name: 'Example', url: 'https://example.com', iconSource: 'custom', customIcon: 'https://example.com/icon' }, false, false))
    .toStartWith('data:image/svg+xml')
})

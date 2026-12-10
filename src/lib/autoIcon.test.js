import { afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test'
import { onlineIconConsent } from './onlineIconConsent.js'

const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key),
}

const { clearAutoIcons, createLetterIcon, getPixelRepeatScale, getResolvedAutoIcon, pickBestIcon, resolveAutoIcon } = await import('./autoIcon.js')

// 构造一个假的图标来源：按域名返回预设的结果，并记录被调用的次数
const fakeSource = (results) => {
  const source = async (url, host) => {
    source.calls += 1
    return results[host] ?? null
  }
  source.calls = 0
  return source
}

const repeatPixels = (pixels, width, height, scale) => {
  const enlargedWidth = width * scale
  return Uint32Array.from({ length: enlargedWidth * height * scale }, (_, index) => {
    const x = Math.floor((index % enlargedWidth) / scale)
    const y = Math.floor(index / (enlargedWidth * scale))
    return pixels[y * width + x]
  })
}

describe('getPixelRepeatScale', () => {
  test('recognizes a 32-pixel icon enlarged to 128 pixels', () => {
    const original = Uint32Array.from({ length: 32 * 32 }, (_, index) => index)
    const enlarged = repeatPixels(original, 32, 32, 4)

    expect(getPixelRepeatScale(original, 32, 32)).toBe(1)
    expect(getPixelRepeatScale(enlarged, 128, 128)).toBe(4)
  })

  test('recognizes threefold enlargement for a rectangular icon with horizontal stripes', () => {
    const original = Uint32Array.from({ length: 48 * 32 }, (_, index) => Math.floor(index / 48))
    const enlarged = repeatPixels(original, 48, 32, 3)

    expect(getPixelRepeatScale(enlarged, 144, 96)).toBe(3)
  })

  test('keeps a native 48-pixel icon with horizontal and vertical detail', () => {
    const original = Uint32Array.from({ length: 48 * 48 }, (_, index) => index)

    expect(getPixelRepeatScale(original, 48, 48)).toBe(1)
  })
})

describe('pickBestIcon', () => {
  test('picks the sharpest candidate', () => {
    expect(pickBestIcon([null, { src: 'a', score: 16 }, { src: 'b', score: 192 }, { src: 'c', score: 32 }])).toEqual({ src: 'b', score: 192 })
  })

  test('keeps the earlier source when sharpness is equal', () => {
    expect(pickBestIcon([{ src: 'own', score: 64 }, { src: 'service', score: 64 }]).src).toBe('own')
  })

  test('returns null when no source has an icon', () => {
    expect(pickBestIcon([null, null])).toBeNull()
  })
})

describe('resolveAutoIcon', () => {
  beforeEach(() => {
    storage.clear()
    clearAutoIcons()
  })

  test('uses the sharpest icon across all sources, not the first one found', async () => {
    // Dribbble 实测：faviconextractor 只有 16px，Google 标称 128px 实为 32px，icon.horse 为 192px
    const sources = [
      fakeSource({}),
      fakeSource({ 'dribbble.com': { src: 'extractor', score: 16 } }),
      fakeSource({ 'dribbble.com': { src: 'google', score: 32 } }),
      fakeSource({ 'dribbble.com': { src: 'horse', score: 192 } }),
    ]
    expect(await resolveAutoIcon('https://dribbble.com/shots/1', 'Dribbble', sources)).toBe('horse')
    expect(getResolvedAutoIcon('https://dribbble.com/other')).toBe('horse')
  })

  test('falls back to a letter icon and remembers it', async () => {
    const result = await resolveAutoIcon('https://www.nothing.com', '悠然', [fakeSource({})])
    expect(result).toBe(createLetterIcon('悠然', 'www.nothing.com'))
    expect(decodeURIComponent(result)).toContain('>悠<')
    expect(JSON.parse(storage.get('newtab_auto_icons'))['www.nothing.com'].fallback).toBe(true)
  })

  test('a failing source does not break the others', async () => {
    const broken = async () => { throw new Error('boom') }
    expect(await resolveAutoIcon('https://ok.com', 'OK', [broken, fakeSource({ 'ok.com': { src: 'ok', score: 64 } })])).toBe('ok')
  })

  test('probes each host only once, even for concurrent requests', async () => {
    const source = fakeSource({ 'c.com': { src: 'c', score: 64 } })
    const results = await Promise.all([resolveAutoIcon('https://c.com/1', 'C', [source]), resolveAutoIcon('https://c.com/2', 'C', [source])])
    expect(results).toEqual(['c', 'c'])
    await resolveAutoIcon('https://c.com/3', 'C', [source])
    expect(source.calls).toBe(1)
  })

  test('rechecks cached icons selected under the previous scoring rules', async () => {
    const host = 'cached.test'
    const url = 'https://' + host
    storage.set('newtab_auto_icons', JSON.stringify({
      [host]: { url: 'pixelated', at: Date.now(), fallback: false, v: 2 },
    }))
    const freshResolver = await import('./autoIcon.js?score-cache-check')
    const source = fakeSource({ [host]: { src: 'clear', score: 48 } })

    expect(await freshResolver.resolveAutoIcon(url, 'Cached', [source])).toBe('clear')
    expect(freshResolver.getResolvedAutoIcon(url)).toBe('clear')
    await freshResolver.resolveAutoIcon(url, 'Cached', [source])
    expect(source.calls).toBe(1)
  })

  test('ignores non-web urls', async () => {
    expect(await resolveAutoIcon('chrome://settings', 'Settings', [fakeSource({})])).toBe('')
    expect(getResolvedAutoIcon('not a url')).toBe('')
  })
})

describe('automatic favicon providers', () => {
  const faviconImUrl = 'https://a.favicon.im/example.com?larger=true&throw-error-on-404=true'
  const faviconDlUrl = 'https://favicondl.com/api/extract?url=example.com'
  const svgIcon = (options = {}) => new Response(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"/></svg>',
    { status: options.status, headers: { 'content-type': 'image/svg+xml', ...options.headers } },
  )
  const responses = new Map()
  let fetchMock

  beforeEach(async () => {
    storage.clear()
    await clearAutoIcons()
    responses.clear()
    fetchMock = spyOn(globalThis, 'fetch').mockImplementation(async (src) =>
      responses.get(src) ?? new Response(null, { status: 404 }),
    )
  })

  afterEach(() => fetchMock.mockRestore())

  test('skips remote icon probing without consent', async () => {
    const permission = spyOn(onlineIconConsent, 'signal').mockReturnValue(AbortSignal.abort())
    try {
      const source = fakeSource({ 'example.com': { src: faviconImUrl, score: 128 } })
      expect(await resolveAutoIcon('https://example.com', 'Example', [source])).toBe('')
      expect(source.calls).toBe(0)
      expect(fetchMock).not.toHaveBeenCalled()
    } finally {
      permission.mockRestore()
    }
  })

  test('discards an icon result if consent was revoked during probing', async () => {
    const controller = new AbortController()
    const permission = spyOn(onlineIconConsent, 'signal').mockReturnValue(controller.signal)
    const { promise, resolve } = Promise.withResolvers()
    const source = async () => promise
    try {
      const task = resolveAutoIcon('https://example.com', 'Example', [source])
      controller.abort()
      resolve({ src: faviconImUrl, score: 128 })
      expect(await task).toBe('')
      expect(getResolvedAutoIcon('https://example.com')).toBe('')
    } finally {
      permission.mockRestore()
    }
  })

  test('queries both new sources by hostname and uses the earlier one on a tie', async () => {
    responses.set(faviconImUrl, svgIcon())
    responses.set(faviconDlUrl, svgIcon())

    expect(await resolveAutoIcon('https://example.com/docs?page=2#links')).toBe(faviconImUrl)
    expect(fetchMock.mock.calls.map(([src]) => src)).toEqual(expect.arrayContaining([faviconImUrl, faviconDlUrl]))
    expect(getResolvedAutoIcon('https://example.com/other')).toBe(faviconImUrl)
  })

  test.each([
    ['a placeholder header', { headers: { 'x-favicon-source': 'default' } }],
    ['a 404 response', { status: 404 }],
  ])('selects the favicondl icon when Favicon.im sends %s', async (label, options) => {
    responses.set(faviconImUrl, svgIcon(options))
    responses.set(faviconDlUrl, svgIcon())

    expect(await resolveAutoIcon('https://example.com')).toBe(faviconDlUrl)
  })
})

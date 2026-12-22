import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test'
import { get } from 'svelte/store'
import { wallpaperLibrary } from './wallpapers.js'
import { supportsBackground, themeKeys } from './themes/index.js'

const globals = {
  window: globalThis.window,
  localStorage: globalThis.localStorage,
  indexedDB: globalThis.indexedDB,
  requestAnimationFrame: globalThis.requestAnimationFrame,
}
const locks = navigator.locks
const storage = new Map()
let stores
let draw

beforeAll(async () => {
  globalThis.window = {
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    addEventListener: () => {},
    showDirectoryPicker: () => {},
  }
  globalThis.localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  }
  globalThis.indexedDB = {}
  navigator.locks = {}
  globalThis.requestAnimationFrame = () => {}
  storage.set('newtab_bg', JSON.stringify({
    version: 2, type: 'none', imageSource: 'folder', imageFolders: [{ id: 'a', name: '壁纸', recursive: false }],
    randomScopes: ['image'],
  }))
  stores = await import('./stores.js')
  stores.bgImageUrls.set(['blob:manual'])
  draw = spyOn(wallpaperLibrary, 'draw').mockImplementation(async () => ({ id: 'a', path: 'wall.jpg', blob: new Blob(['image']) }))
})

afterAll(() => {
  draw?.mockRestore()
  Object.assign(globalThis, globals)
  navigator.locks = locks
})

for (const source of ['generate', 'presets']) {
  test(`${source} 抽中图片时沿用文件夹来源，换图后仍处于随机模式`, async () => {
    const { bgConfig, resolvedBgStyle, wallpaperPlayer, refreshRandomBackground } = stores
    bgConfig.set('type', 'none')
    bgConfig.set('randomSource', source)
    bgConfig.set('type', 'image')
    await Bun.sleep(0)
    const before = get(wallpaperPlayer.url)
    expect(before).toStartWith('blob:')
    bgConfig.set('type', 'random')
    await Bun.sleep(0)
    const first = get(wallpaperPlayer.url)
    expect(first).not.toBe(before)
    expect(get(resolvedBgStyle)).toContain(`url(${first})`)
    expect(get(resolvedBgStyle)).not.toContain('blob:manual')
    refreshRandomBackground()
    await Bun.sleep(0)
    const second = get(wallpaperPlayer.url)
    expect(second).not.toBe(first)
    expect(get(resolvedBgStyle)).toContain(`url(${second})`)
    expect(get(bgConfig).type).toBe('random')
    bgConfig.set('type', 'none')
  })
}

test('未勾选图片时不读取文件夹，空目录配置不会回退到手动图库', async () => {
  const { bgConfig, resolvedBgStyle } = stores
  draw.mockClear()
  bgConfig.set('randomScopes', ['solid'])
  bgConfig.set('type', 'random')
  expect(get(resolvedBgStyle)).not.toContain('url(')
  bgConfig.set('imageFolders', [])
  bgConfig.set('randomScopes', ['image'])
  expect(get(resolvedBgStyle)).not.toContain('url(')
  expect(draw).not.toHaveBeenCalled()
})

const folder = { id: 'a', name: '壁纸', recursive: false }

test('便当主题跳过默认底色和纯色的模糊，随机模式跟随实际抽到的背景', async () => {
  const { bgConfig, bgIsUniform } = stores
  const previous = get(bgConfig)
  bgConfig.set('type', 'none')
  expect(get(bgIsUniform)).toBe(true)
  bgConfig.set('type', 'solid')
  expect(get(bgIsUniform)).toBe(true)
  bgConfig.set('type', 'random')
  for (const source of ['generate', 'presets']) {
    bgConfig.set('randomSource', source)
    bgConfig.set('randomScopes', ['solid'])
    expect(get(bgIsUniform)).toBe(true)
    bgConfig.set('randomScopes', ['gradient'])
    expect(get(bgIsUniform)).toBe(false)
    bgConfig.set('randomScopes', ['dynamic'])
    expect(get(bgIsUniform)).toBe(false)
  }
  bgConfig.set('imageFolders', [folder])
  bgConfig.set('type', 'image')
  await Bun.sleep(0)
  expect(get(bgIsUniform)).toBe(false)
  bgConfig.select(previous)
})

test('极简和终端主题不提供换背景入口，也不加载壁纸', async () => {
  const { bgConfig, shuffleBackground, theme } = stores
  expect(themeKeys.filter((key) => !supportsBackground(key))).toEqual(['terminal', 'minimal'])
  const previous = get(theme)
  bgConfig.set('type', 'none')
  bgConfig.set('imageFolders', [folder])
  draw.mockClear()
  for (const key of ['minimal', 'terminal']) {
    theme.set(key)
    await shuffleBackground(() => 0.9999)
    expect(get(bgConfig).type).toBe('none')
  }
  theme.set(previous)
  expect(draw).not.toHaveBeenCalled()
})

test('连续移除基于最新配置更新，不会恢复已移除的目录或丢失新增目录', async () => {
  const { bgConfig } = stores
  bgConfig.set('type', 'none')
  bgConfig.set('imageFolders', [folder, { ...folder, id: 'b' }])
  let queue = Promise.resolve()
  const unlink = spyOn(wallpaperLibrary, 'unlink').mockImplementation((id, commit) => {
    queue = queue.then(() => commit(async () => {}))
    return queue
  })
  const pending = Promise.all([bgConfig.removeFolder('a'), bgConfig.removeFolder('b')])
  const extra = { ...folder, id: 'c' }
  bgConfig.set('imageFolders', [...get(bgConfig).imageFolders, extra])
  await pending
  unlink.mockRestore()
  expect(get(bgConfig).imageFolders).toEqual([extra])
})

test('添加目录时配置或目录事务写入失败均保留原列表，可立即重试', async () => {
  const { bgConfig } = stores
  bgConfig.set('type', 'none')
  bgConfig.set('imageFolders', [])
  const before = storage.get('newtab_bg')
  let writes = 0
  const link = spyOn(wallpaperLibrary, 'link').mockImplementation(async (id, handle, commit) => {
    await commit(async () => {
      if (++writes === 1) throw Error('IndexedDB')
    })
    return true
  })
  const save = spyOn(localStorage, 'setItem').mockImplementationOnce(() => { throw Error('quota') })
  try {
    await expect(bgConfig.linkFolder(folder, {})).rejects.toThrow()
    expect(writes).toBe(0)
    expect(get(bgConfig).imageFolders).toEqual([])
    expect(storage.get('newtab_bg')).toBe(before)
    await expect(bgConfig.linkFolder(folder, {})).rejects.toThrow()
    expect(writes).toBe(1)
    expect(get(bgConfig).imageFolders).toEqual([])
    expect(storage.get('newtab_bg')).toBe(before)
    expect(await bgConfig.linkFolder(folder, {})).toBe(true)
    expect(get(bgConfig).imageFolders).toEqual([folder])
    expect(JSON.parse(storage.get('newtab_bg')).imageFolders).toEqual([folder])
  } finally {
    save.mockRestore()
    link.mockRestore()
  }
})

test('右键抽到不可用目录时保留其他预设，不进入空白图片模式', async () => {
  const { bgConfig, shuffleBackground, resolvedBgStyle } = stores
  bgConfig.set('type', 'gradient')
  bgConfig.set('imageFolders', [folder])
  const scan = spyOn(wallpaperLibrary, 'scan').mockResolvedValue(undefined)
  const inspect = spyOn(wallpaperLibrary, 'inspect').mockResolvedValue([])
  draw.mockClear()
  draw.mockResolvedValueOnce(null).mockResolvedValueOnce(null)
  const types = []
  const stop = bgConfig.subscribe(({ type }) => types.push(type))
  await shuffleBackground(() => 0.9999)
  stop()
  scan.mockRestore()
  inspect.mockRestore()
  expect(draw).toHaveBeenCalledTimes(2)
  expect(types).not.toContain('image')
  expect(get(bgConfig).type).toBe('dynamic')
  expect(get(resolvedBgStyle)).not.toContain('blob:manual')
})

test('右键抽到可用目录只加载一次，授权失效后可切到其他背景', async () => {
  const { bgConfig, shuffleBackground, resolvedBgStyle } = stores
  bgConfig.set('type', 'solid')
  bgConfig.set('imageFolders', [folder])
  draw.mockClear()
  await shuffleBackground(() => 0.9999)
  expect(get(bgConfig).type).toBe('image')
  expect(get(resolvedBgStyle)).toContain('url(blob:')
  expect(draw).toHaveBeenCalledTimes(1)
  const scan = spyOn(wallpaperLibrary, 'scan').mockResolvedValue(undefined)
  const inspect = spyOn(wallpaperLibrary, 'inspect').mockResolvedValue([])
  draw.mockResolvedValueOnce(null).mockResolvedValueOnce(null)
  await shuffleBackground(() => 0)
  scan.mockRestore()
  inspect.mockRestore()
  expect(get(bgConfig).type).toBe('solid')
  expect(get(bgConfig).imageSource).toBe('folder')
})

test('连续右键换图时，旧请求不会取消新请求或覆盖最新选择', async () => {
  const { bgConfig, shuffleBackground, wallpaperPlayer } = stores
  bgConfig.set('type', 'solid')
  bgConfig.set('imageFolders', [folder])
  const first = Promise.withResolvers()
  const second = Promise.withResolvers()
  draw.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
  const oldRequest = shuffleBackground(() => 0.9999)
  const newRequest = shuffleBackground(() => 0.9999)
  first.resolve(null)
  await oldRequest
  second.resolve({ id: 'a', path: 'new.jpg', blob: new Blob(['new']) })
  await newRequest
  expect(get(bgConfig).type).toBe('image')
  expect(get(wallpaperPlayer.url)).toStartWith('blob:')
  bgConfig.set('type', 'none')
})

import { afterAll, beforeEach, describe, expect, test } from 'bun:test'

const originalIndexedDB = globalThis.indexedDB
const originalCreateObjectURL = URL.createObjectURL
const originalRevokeObjectURL = URL.revokeObjectURL
const originalLocalStorage = globalThis.localStorage

const createFakeIndexedDB = (initialEntries = {}) => {
  const storeData = new Map(Object.entries(initialEntries))
  let openCalls = 0

  const makeRequest = (execute) => {
    const req = { result: undefined, error: null, onsuccess: null, onerror: null }
    queueMicrotask(() => {
      try {
        req.result = execute()
        req.onsuccess?.()
      } catch (error) {
        req.error = error
        req.onerror?.()
      }
    })
    return req
  }

  const db = {
    createObjectStore: () => {},
    transaction: () => {
      const tx = { oncomplete: null, onerror: null }
      let pendingOps = 0
      let finished = false
      const settle = () => {
        if (!finished && pendingOps === 0) {
          finished = true
          tx.oncomplete?.()
        }
      }
      const runOp = (fn) => {
        pendingOps += 1
        const req = makeRequest(() => fn())
        const origSuccess = req.onsuccess
        req.onsuccess = () => {
          origSuccess?.()
        }
        queueMicrotask(() => {
          pendingOps -= 1
          settle()
        })
        return req
      }

      tx.objectStore = () => ({
        getAllKeys: () => runOp(() => [...storeData.keys()]),
        getAll: () => runOp(() => [...storeData.values()]),
        put: (val, key) => runOp(() => storeData.set(key, val)),
        delete: (key) => runOp(() => storeData.delete(key)),
        clear: () => runOp(() => storeData.clear()),
      })

      queueMicrotask(settle)
      return tx
    },
  }

  return {
    storeData,
    getOpenCalls: () => openCalls,
    indexedDB: {
      open: () => {
        openCalls += 1
        const req = { result: db, onupgradeneeded: null, onsuccess: null, onerror: null }
        queueMicrotask(() => req.onsuccess?.())
        return req
      },
    },
  }
}

const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key),
}

let nextUrlId = 1
const revokedUrls = []

URL.createObjectURL = () => `blob:mock-${nextUrlId++}`
URL.revokeObjectURL = (url) => {
  revokedUrls.push(url)
}

let fakeDb
let cacheMod

const loadFreshIconCache = async (initialEntries) => {
  fakeDb = createFakeIndexedDB(initialEntries)
  globalThis.indexedDB = fakeDb.indexedDB
  cacheMod = await import(`./iconCache.js?v=${Date.now()}-${Math.random()}`)
  return cacheMod
}

beforeEach(() => {
  revokedUrls.length = 0
  nextUrlId = 1
  storage.clear()
})

afterAll(() => {
  globalThis.indexedDB = originalIndexedDB
  URL.createObjectURL = originalCreateObjectURL
  URL.revokeObjectURL = originalRevokeObjectURL
  if (originalLocalStorage === undefined) {
    delete globalThis.localStorage
  } else {
    globalThis.localStorage = originalLocalStorage
  }
})

describe('iconCache 优化逻辑', () => {
  test('并发调用 initIconCache 只打开并读取一次数据库', async () => {
    const iconCache = await loadFreshIconCache({
      'https://a.test/icon.png': { blob: new Blob(['a']) },
      'https://b.test/icon.png': { blob: new Blob(['b']) },
    })

    await Promise.all([
      iconCache.initIconCache(),
      iconCache.initIconCache(),
      iconCache.initIconCache(),
    ])
    await iconCache.initIconCache()

    expect(fakeDb.getOpenCalls()).toBe(1)
    expect(iconCache.getCachedIconUrl('https://a.test/icon.png')).toBe('blob:mock-1')
    expect(iconCache.getCachedIconUrl('https://b.test/icon.png')).toBe('blob:mock-2')
  })

  test('pruneIconCache 只清理不在活跃集合中的缓存并释放 ObjectURL', async () => {
    const iconCache = await loadFreshIconCache({
      'https://keep.test/icon.png': { blob: new Blob(['keep']) },
      'https://stale.test/icon.png': { blob: new Blob(['stale']) },
    })

    await iconCache.initIconCache()
    await iconCache.pruneIconCache(new Set(['https://keep.test/icon.png']))

    expect(iconCache.getCachedIconUrl('https://keep.test/icon.png')).toBe('blob:mock-1')
    expect(iconCache.getCachedIconUrl('https://stale.test/icon.png')).toBeNull()
    expect(revokedUrls).toEqual(['blob:mock-2'])
    expect(fakeDb.storeData.has('https://keep.test/icon.png')).toBe(true)
    expect(fakeDb.storeData.has('https://stale.test/icon.png')).toBe(false)
  })

  test('clearIconCache 会释放所有内存中的 ObjectURL', async () => {
    const iconCache = await loadFreshIconCache({
      'https://one.test/icon.png': { blob: new Blob(['1']) },
      'https://two.test/icon.png': { blob: new Blob(['2']) },
    })

    await iconCache.initIconCache()
    await iconCache.clearIconCache()

    expect(revokedUrls).toEqual(['blob:mock-1', 'blob:mock-2'])
    expect(iconCache.getCachedIconUrl('https://one.test/icon.png')).toBeNull()
    expect(fakeDb.storeData.size).toBe(0)
  })
})

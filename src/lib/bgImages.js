const DB_NAME = 'newtab_bg'
const STORE_NAME = 'images'
const KEY = 'list'

// 数据库连接只打开一次，之后的读写复用同一个连接；打开失败时下次再重试
let dbPromise = null
const openDB = () => {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  dbPromise.catch(() => {
    dbPromise = null
  })
  return dbPromise
}

export const getImages = async () => {
  const db = await openDB()
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).get(KEY)
    req.onsuccess = () => resolve(req.result || [])
    req.onerror = () => resolve([])
  })
}

export const saveImages = async (blobs) => {
  const db = await openDB()
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(blobs, KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => resolve()
  })
}

// 手动添加和文件夹壁纸共享缩放逻辑，按屏幕实际像素限制长边，不放大小图。
export const resizeBgBlob = async (file) => {
  const bitmap = await createImageBitmap(file)
  const screenSide = Math.round(Math.max(screen.width, screen.height) * window.devicePixelRatio)
  const maxSide = Math.min(3840, Math.max(1920, screenSide))
  const scale = Math.min(maxSide / bitmap.width, maxSide / bitmap.height, 1)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  try {
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  } finally {
    bitmap.close()
  }
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92))
}

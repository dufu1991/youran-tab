// 目录句柄和索引只能保存在本机。分开存放索引，命中预缓存时无需读取路径列表。
let connection
const openDatabase = () => {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('youran_wallpapers', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('library')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => {
      connection = null
      reject(request.error)
    }
  })
  return connection
}

const read = async (key) => {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = db.transaction('library').objectStore('library').get(key)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// 同一批更新在一个事务里提交，避免关页时留下不完整的索引或重复消费缓存。
const write = async (changes) => {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('library', 'readwrite')
    const store = tx.objectStore('library')
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) store.delete(key)
      else store.put(value, key)
    }
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
  })
}

export const wallpaperStorage = { read, write }

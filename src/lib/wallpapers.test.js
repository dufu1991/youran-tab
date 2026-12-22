import { describe, expect, test } from 'bun:test'
import { resolveObjectURL } from 'node:buffer'
import { get } from 'svelte/store'
import { createWallpaperLibrary, scanImages } from './wallpapers.js'
import { createWallpaperPlayer } from './wallpaperPlayer.js'

const directory = (name, files = []) => {
  const entries = new Map()
  const folder = {
    name, kind: 'directory', entries, scans: 0, permission: 'granted',
    isSameEntry: async (other) => other === folder,
    resolve: async (other) => {
      if (folder === other) return []
      for (const entry of entries.values()) {
        if (entry.kind !== 'directory') continue
        const path = await entry.resolve(other)
        if (path) return [entry.name, ...path]
      }
      return null
    },
    queryPermission: async () => folder.permission,
    values: () => {
      folder.scans++
      const iterator = entries.values()
      const values = {
        [Symbol.asyncIterator]: () => values,
        next: async () => {
          if (folder.moved) throw Error('missing')
          return iterator.next()
        },
      }
      return values
    },
    getFileHandle: async (key) => {
      if (folder.moved || !entries.has(key)) throw Error('missing')
      return entries.get(key)
    },
    getDirectoryHandle: async (key) => entries.get(key),
    add: (file) => entries.set(file, { name: file, kind: 'file', getFile: async () => ({ name: file, size: 10, lastModified: 1 }) }),
  }
  files.forEach(folder.add)
  return folder
}

const setup = async (...directories) => {
  const data = new Map()
  const reads = []
  const locks = new Map()
  const lock = (name, task) => {
    const next = (locks.get(name) || Promise.resolve()).then(task, task)
    locks.set(name, next)
    return next
  }
  const storage = {
    read: async (key) => {
      reads.push(key)
      return data.get(key)
    },
    write: async (changes) => {
      for (const [key, value] of Object.entries(changes)) {
        if (value === null) data.delete(key)
        else data.set(key, value)
      }
    },
  }
  const resize = async (file) => {
    if (file.name === 'broken.jpg') throw Error('decode')
    return new Blob([file.name])
  }
  const library = createWallpaperLibrary(storage, resize, lock)
  const folders = directories.map(({ name }, index) => ({ id: String(index), name, recursive: false }))
  for (const [index, folder] of directories.entries()) await library.link(String(index), folder)
  return { library, data, reads, folders }
}

describe('壁纸文件夹', () => {
  test('重新添加仅残留句柄的目录时替换旧索引，已配置的目录仍然拒绝重复添加', async () => {
    const album = directory('相册', ['1.jpg'])
    const { library, data, folders } = await setup(album)
    await library.scan(folders)
    const configured = (id) => id === 'new'
    expect(await library.link('new', album, undefined, configured)).toBe(true)
    expect(data.has('paths:0')).toBe(false)
    expect(data.get('folders').map(({ id }) => id)).toEqual(['new'])
    expect(await library.link('other', album, undefined, configured)).toBe(false)
  })

  test('配置保存失败不残留句柄，重试可添加同一目录，重新关联和移除失败均保留原索引', async () => {
    const { library, data } = await setup()
    const album = directory('相册', ['1.jpg'])
    const fail = async () => { throw Error('quota') }
    await expect(library.link('a', album, fail)).rejects.toThrow('quota')
    expect(data.has('folders')).toBe(false)
    expect(await library.link('b', album)).toBe(true)
    const folders = [{ id: 'b', name: album.name, recursive: false }]
    await library.scan(folders)
    await library.draw(folders, null, true)
    const next = data.get('next')
    await expect(library.link('b', directory('其他'), fail)).rejects.toThrow('quota')
    await expect(library.unlink('b', fail)).rejects.toThrow('quota')
    expect(data.get('folders')[0].handle).toBe(album)
    expect(data.get('paths:b')).toEqual(['1.jpg'])
    expect(data.get('next')).toBe(next)
  })

  test('并发移除只清理指定目录，保留其他目录及索引', async () => {
    const { library, folders, data } = await setup(directory('甲', ['1.jpg']), directory('乙', ['2.jpg']), directory('丙', ['3.jpg']))
    await library.scan(folders)
    await library.draw(folders, null, true)
    await Promise.all([library.unlink('0'), library.unlink('1')])
    expect(data.get('folders').map(({ id }) => id)).toEqual(['2'])
    expect(data.has('paths:0')).toBe(false)
    expect(data.has('paths:1')).toBe(false)
    expect(data.has('next')).toBe(false)
    expect((await library.draw(folders)).path).toBe('3.jpg')
  })

  test('新增目录后立即换图仍会扫描新目录，后台扫描不替换当前壁纸', async () => {
    const root = directory('甲', ['1.jpg', '2.jpg'])
    const extra = directory('乙', ['3.jpg'])
    const { library, folders } = await setup(root, extra)
    const jobs = []
    const player = createWallpaperPlayer(library, (callback) => jobs.push(callback))
    await player.configure(folders.slice(0, 1))
    await player.configure(folders)
    await player.change()
    const current = get(player.url)
    expect(extra.scans).toBe(0)
    while (jobs.length) await jobs.shift()()
    expect(extra.scans).toBe(1)
    expect(get(player.status).map((item) => item.count)).toEqual([2, 1])
    expect(get(player.url)).toBe(current)
    player.configure([])
  })

  test('先添加子目录再添加递归父目录，同一文件只计数和抽取一次', async () => {
    const child = directory('旅行', ['山.jpg'])
    const root = directory('相册', ['海.jpg'])
    root.entries.set(child.name, child)
    const { library, folders } = await setup(child, root)
    await library.scan([folders[0]])
    const displayed = await library.draw([folders[0]])
    expect(displayed.path).toBe('山.jpg')
    folders[1].recursive = true
    await library.scan(folders)
    const status = await library.inspect(folders)
    expect(status[0]).toMatchObject({ covered: true, count: 0, linked: true })
    expect(status[1].count).toBe(2)
    const first = await library.draw(folders, displayed)
    expect(first.path).toBe('海.jpg')
    await library.draw(folders, null, true)
    const second = await library.draw(folders)
    expect(first.id).toBe('1')
    expect(second.id).toBe('1')
    expect(await first.blob.text()).not.toBe(await second.blob.text())
    root.permission = 'denied'
    expect((await library.draw(folders)).id).toBe('0')
    expect((await library.inspect(folders))[0].count).toBe(1)
    root.permission = 'granted'
    folders[1].recursive = false
    await library.scan(folders)
    expect((await library.inspect(folders)).map((item) => item.count)).toEqual([1, 1])
  })

  test('按文件名过滤，默认不读子目录，递归时保留相对路径', async () => {
    const files = ['a.jpg', '2.JPEG', '3.png', 'b.WebP', '4.avif', '5.GIF', '6.BMP']
    const root = directory('相册', [...files, '1.svg', 'a.png.txt', 'video.mp4'])
    root.entries.set('旅行', directory('旅行', ['山.jpg']))
    expect(await scanImages(root, false)).toEqual(files)
    expect(await scanImages(root, true)).toEqual([...files, '旅行/山.jpg'])
  })

  test('拒绝重复句柄，允许同名的不同目录，按标识移除本地记录', async () => {
    const a = directory('相册', ['a.jpg'])
    const b = directory('相册', ['b.jpg'])
    const { library, folders, data } = await setup(a, b)
    expect(await library.link('2', a)).toBe(false)
    await library.scan(folders)
    const first = await library.draw(folders)
    const second = await library.draw(folders)
    expect(second.id).not.toBe(first.id)
    await library.draw(folders, null, true)
    await library.retain([folders[1]])
    expect(data.has('next')).toBe(false)
    expect(data.has('paths:0')).toBe(false)
    expect(data.get('paths:1')).toEqual(['b.jpg'])
    await library.retain([])
    expect(data.get('folders')).toEqual([])
    expect(a.entries.has('a.jpg')).toBe(true)
  })

  test('多页扫描共享 5 分钟间隔，手动刷新和更改递归选项立即生效', async () => {
    const root = directory('相册')
    root.entries.set('山', directory('山', ['山.jpg']))
    const { library, folders, data } = await setup(root)
    await Promise.all([library.scan(folders), library.scan(folders)])
    expect(root.scans).toBe(1)
    expect(await library.draw(folders)).toBeNull()
    root.add('1.png')
    await library.scan(folders)
    expect(data.get('paths:0')).toEqual([])
    data.get('folders')[0].scannedAt -= 300000
    await library.scan(folders)
    expect(data.get('paths:0')).toEqual(['1.png'])
    folders[0].recursive = true
    await library.scan(folders)
    expect(data.get('paths:0')).toEqual(['山/山.jpg', '1.png'])
    root.entries.delete('1.png')
    await library.scan(folders, true)
    expect((await library.draw(folders)).path).toBe('山/山.jpg')
  })

  test('只准备一张，读取缓存无需路径列表，连续开页不会抽到同一张', async () => {
    const { library, folders, data, reads } = await setup(directory('相册', ['1.jpg', '2.jpg']))
    await library.scan(folders)
    const first = await library.draw(folders)
    await Promise.all([library.draw(folders, null, true), library.draw(folders, null, true)])
    const prepared = data.get('next')
    expect(prepared.path).not.toBe(first.path)
    reads.length = 0
    expect(await library.draw(folders)).toEqual(prepared)
    expect(reads).not.toContain('paths:0')
    expect(data.has('next')).toBe(false)
    const [a, b] = await Promise.all([library.draw(folders), library.draw(folders)])
    expect(a.path).not.toBe(b.path)
    expect((await library.draw(folders, a)).path).not.toBe(a.path)
  })

  test('权限失效不读取预缓存，不主动请求权限，允许重新关联', async () => {
    const root = directory('相册', ['1.jpg'])
    const { library, folders, data } = await setup(root)
    await library.scan(folders)
    await library.draw(folders, null, true)
    root.permission = 'prompt'
    expect(await library.draw(folders)).toBeNull()
    expect(data.has('next')).toBe(false)
    expect((await library.inspect(folders))[0].pending).toBe(root)
    expect((await library.inspect([{ id: 'other' }]))[0].linked).toBe(false)
    await library.link('0', directory('其他', ['2.jpg']))
    await library.scan(folders)
    expect((await library.draw(folders)).path).toBe('2.jpg')
  })

  test('缓存文件被删除、其他图片损坏、整个目录被移动时跳过不可用项', async () => {
    const root = directory('相册', ['ok.jpg', 'broken.jpg'])
    const { library, folders, data } = await setup(root)
    await library.scan(folders)
    await library.draw(folders, null, true)
    expect(data.get('next').path).toBe('ok.jpg')
    root.entries.delete('ok.jpg')
    expect(await library.draw(folders)).toBeNull()
    expect(data.get('paths:0')).toEqual([])
    root.add('new.jpg')
    await library.scan(folders, true)
    root.moved = true
    expect(await library.draw(folders)).toBeNull()
    expect((await library.inspect(folders))[0].linked).toBe(false)
  })

  test('后台更新不替换正在显示的图片，切换模式释放对象地址', async () => {
    const root = directory('相册', ['1.jpg', '2.jpg'])
    const { library, folders, data } = await setup(root)
    const jobs = []
    const player = createWallpaperPlayer(library, (callback) => jobs.push(callback))
    await library.scan(folders)
    data.get('folders')[0].scannedAt -= 300000
    await player.configure(folders)
    const first = get(player.url)
    expect(first).toStartWith('blob:')
    expect(root.scans).toBe(1)
    await jobs.shift()()
    expect(root.scans).toBe(2)
    expect(get(player.url)).toBe(first)
    await jobs.shift()()
    await player.change()
    expect(get(player.url)).not.toBe(first)
    expect(resolveObjectURL(first)).toBeUndefined()
    player.configure([])
    expect(get(player.url)).toBe('')
    await jobs.shift()()
    expect(data.has('next')).toBe(false)
  })
})

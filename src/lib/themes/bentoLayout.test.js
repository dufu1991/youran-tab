import { expect, test } from 'bun:test'
import { gridRects, insetTiles } from './bentoLayout.js'

test('不等分磁贴与裁剪区域保留相同的间距及站点标识', () => {
  const tiles = [
    { id: 'site', x: 0, y: 0, w: 123.5, h: 90 },
    { id: 'folder', x: 123.5, y: 0, w: 76.5, h: 90 },
  ]
  expect(insetTiles(tiles, 6)).toEqual([
    { id: 'site', x: 3, y: 3, w: 117.5, h: 84 },
    { id: 'folder', x: 126.5, y: 3, w: 70.5, h: 84 },
  ])
  expect(tiles[0].x).toBe(0)
})

test('等分网格保留小数列宽，最后一行的空位和添加按钮不参与模糊', () => {
  expect(gridRects(3, 201, 2, 6)).toEqual([
    { x: 0, y: 0, w: 97.5, h: 97.5 },
    { x: 103.5, y: 0, w: 97.5, h: 97.5 },
    { x: 0, y: 103.5, w: 97.5, h: 97.5 },
  ])
  expect(gridRects(0, 800, 4, 12)).toEqual([])
})

test('间距超过可用空间时，裁剪区域尺寸不会为负', () => {
  expect(insetTiles([{ x: 0, y: 0, w: 5, h: 2 }], 12)[0]).toMatchObject({ w: 0, h: 0 })
  expect(gridRects(1, 100, 8, 32)[0]).toMatchObject({ w: 0, h: 0 })
})

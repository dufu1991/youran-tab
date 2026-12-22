// 不等分布局的相邻磁贴各让出一半间距。
export const insetTiles = (tiles, gap) => tiles.map((tile) => ({
  ...tile,
  x: tile.x + gap / 2,
  y: tile.y + gap / 2,
  w: Math.max(0, tile.w - gap),
  h: Math.max(0, tile.h - gap),
}))

// 等分布局与网格使用相同的列宽，最后一行只为实际站点生成裁剪区域。
export const gridRects = (count, width, cols, gap) => {
  const side = Math.max(0, (width - gap * (cols - 1)) / cols)
  return Array.from({ length: count }, (_, index) => ({
    x: (index % cols) * (side + gap),
    y: Math.floor(index / cols) * (side + gap),
    w: side,
    h: side,
  }))
}

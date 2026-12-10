import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const distDirs = {
  chrome: 'dist',
  edge: 'dist-edge',
  firefox: 'dist-firefox',
}
const browser = process.argv[2]
if (!Object.hasOwn(distDirs, browser)) {
  throw new Error('请指定要打包的浏览器：chrome、edge 或 firefox。')
}

const rootDir = fileURLToPath(new URL('../', import.meta.url))
const distDir = join(rootDir, distDirs[browser])
const { version } = JSON.parse(readFileSync(join(distDir, 'manifest.json'), 'utf8'))
if (typeof version !== 'string' || !version.trim()) {
  throw new Error(`${distDirs[browser]}/manifest.json 缺少版本号。`)
}

const releaseDir = join(rootDir, 'release')
const filename = `youran-tab-${browser}-${version}.zip`
const outputPath = join(releaseDir, filename)
mkdirSync(releaseDir, { recursive: true })
const stagingDir = mkdtempSync(join(releaseDir, '.pack-'))

try {
  const stagingPath = join(stagingDir, filename)
  const result = spawnSync('zip', ['-qr', stagingPath, '.', '-x', '.DS_Store', '*/.DS_Store'], {
    cwd: distDir,
    stdio: 'inherit',
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`扩展压缩失败，退出码：${result.status}。`)
  renameSync(stagingPath, outputPath)
} finally {
  rmSync(stagingDir, { recursive: true, force: true })
}

console.log(`已生成扩展压缩包：${outputPath}`)

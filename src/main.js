import { hasExistingNewtabData } from './lib/configMigrations.js'
import { initIconCache } from './lib/iconCache.js'
import { onlineIconConsent } from './lib/onlineIconConsent.js'
import { initStorage, initialStorageKeys } from './lib/storage.js'
import './app.css'

// 与扩展存储读取并行启动图标缓存加载，缩短冷启动等待时间
initIconCache().catch(() => {})

// 各个 store 在模块加载时同步读取存储，所以要先把扩展存储读进内存（首次运行时顺带搬迁旧版 localStorage 数据），
// 再加载依赖 store 的模块并渲染
await Promise.all([initStorage(), onlineIconConsent.initialize()])
const isFirstRun = !hasExistingNewtabData(initialStorageKeys())
await import('./start.js')

if (isFirstRun) {
  import('./lib/onboarding.js')
    .then(({ startOnboarding }) => startOnboarding())
    .catch((error) => console.error('[youran-tab] 启动新手导览失败', error))
}

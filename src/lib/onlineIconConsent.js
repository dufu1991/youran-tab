import { writable } from 'svelte/store'

export const requiresOnlineIconConsent = globalThis.location?.protocol === 'moz-extension:'
  || /\bFirefox\//.test(globalThis.navigator?.userAgent ?? '')

const dataPermission = 'browsingActivity'
const request = { data_collection: [dataPermission] }
const blockedSignal = AbortSignal.abort()

export const createOnlineIconConsent = (required, permissions) => {
  const { subscribe, set } = writable(!required)
  let controller
  let revision = 0
  let initialization

  const applyPermission = (allowed) => {
    if (allowed) {
      controller ??= new AbortController()
    } else {
      controller?.abort()
      controller = undefined
    }
    set(allowed)
  }

  const handleChange = (allowed) => ({ data_collection }) => {
    if (!data_collection?.includes(dataPermission)) return
    revision += 1
    applyPermission(allowed)
  }

  const refresh = async () => {
    const observedRevision = ++revision
    const granted = await permissions.getAll().catch(() => null)
    if (observedRevision === revision) applyPermission(granted?.data_collection?.includes(dataPermission) === true)
  }

  const initialize = () => {
    if (!required || !permissions) return
    if (!initialization) {
      permissions.onAdded.addListener(handleChange(true))
      permissions.onRemoved.addListener(handleChange(false))
      initialization = refresh()
    }
    return initialization
  }

  const setEnabled = async (enabled) => {
    if (!permissions) throw new Error('Firefox data permissions are unavailable')
    // 授权请求须在点击事件中发起，调用前不能等待其他异步操作。
    const changed = await (enabled ? permissions.request(request) : permissions.remove(request))
    if (changed) await refresh()
  }

  return {
    subscribe,
    initialize,
    setEnabled,
    signal: () => required ? (controller?.signal ?? blockedSignal) : undefined,
  }
}

export const onlineIconConsent = createOnlineIconConsent(requiresOnlineIconConsent, globalThis.browser?.permissions)

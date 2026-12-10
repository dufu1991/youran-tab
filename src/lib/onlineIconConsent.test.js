import { expect, test } from 'bun:test'
import { get } from 'svelte/store'
import { createOnlineIconConsent } from './onlineIconConsent.js'

const browsingActivity = { data_collection: ['browsingActivity'] }

const createPermissions = (initiallyAllowed = false) => {
  const added = new Set()
  const removed = new Set()
  let allowed = initiallyAllowed
  const change = (next) => {
    allowed = next
    for (const listener of next ? added : removed) listener(browsingActivity)
  }

  return {
    api: {
      getAll: async () => allowed ? browsingActivity : { data_collection: [] },
      onAdded: { addListener: (listener) => added.add(listener) },
      onRemoved: { addListener: (listener) => removed.add(listener) },
      request: async (permission) => {
        expect(permission).toEqual(browsingActivity)
        change(true)
        return true
      },
      remove: async (permission) => {
        expect(permission).toEqual(browsingActivity)
        change(false)
        return true
      },
    },
    change,
  }
}

test('Firefox requests consent on demand and aborts icon requests when revoked in another tab', async () => {
  const { api, change } = createPermissions()
  const consent = createOnlineIconConsent(true, api)
  expect(consent.signal().aborted).toBe(true)
  await consent.initialize()
  expect(get(consent)).toBe(false)

  await consent.setEnabled(true)
  expect(get(consent)).toBe(true)
  const authorizedSignal = consent.signal()
  expect(authorizedSignal.aborted).toBe(false)

  change(false)
  expect(get(consent)).toBe(false)
  expect(authorizedSignal.aborted).toBe(true)
  expect(consent.signal().aborted).toBe(true)

  change(true)
  expect(consent.signal()).not.toBe(authorizedSignal)
  await consent.setEnabled(false)
  expect(get(consent)).toBe(false)
})

test('declining consent leaves Firefox icon requests disabled', async () => {
  const { api } = createPermissions()
  api.request = async () => false
  const consent = createOnlineIconConsent(true, api)
  await consent.initialize()
  await consent.setEnabled(true)
  expect(get(consent)).toBe(false)
  expect(consent.signal().aborted).toBe(true)
})

test('an older permission read cannot re-enable downloads after a revocation', async () => {
  const { api, change } = createPermissions(true)
  const { promise, resolve } = Promise.withResolvers()
  api.getAll = () => promise
  const consent = createOnlineIconConsent(true, api)
  const initialized = consent.initialize()
  change(false)
  resolve(browsingActivity)
  await initialized
  expect(get(consent)).toBe(false)
  expect(consent.signal().aborted).toBe(true)
})

test('honors an existing Firefox grant and keeps other browsers enabled', async () => {
  const { api } = createPermissions(true)
  const firefox = createOnlineIconConsent(true, api)
  await firefox.initialize()
  expect(get(firefox)).toBe(true)
  expect(firefox.signal().aborted).toBe(false)

  const chromium = createOnlineIconConsent(false)
  expect(get(chromium)).toBe(true)
  expect(chromium.signal()).toBeUndefined()
})

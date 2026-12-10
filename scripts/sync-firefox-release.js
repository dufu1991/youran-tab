import { createHash } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import firefoxManifest from '../config/manifests/firefox.json'

const extensionId = firefoxManifest.browser_specific_settings.gecko.id

const request = async (url, options, allowMissing = false) => {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(30_000) })
  if (allowMissing && response.status === 404) return null
  if (!response.ok) {
    throw new Error(`${options?.method ?? 'GET'} ${new URL(url).pathname} returned HTTP ${response.status}.`)
  }
  return response
}

const verifyManifest = async (bytes, version) => {
  const directory = await mkdtemp(join(tmpdir(), 'youran-firefox-'))
  try {
    const archive = join(directory, 'signed.xpi')
    await Bun.write(archive, bytes)
    const result = Bun.spawnSync(['unzip', '-p', archive, 'manifest.json'], { stderr: 'inherit' })
    if (result.exitCode !== 0) throw new Error('The Mozilla XPI has no readable manifest.json.')

    const manifest = JSON.parse(result.stdout.toString())
    if (manifest.version !== version || manifest.browser_specific_settings?.gecko?.id !== extensionId) {
      throw new Error(`The Mozilla XPI manifest does not match ${extensionId} ${version}.`)
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

const syncFirefoxRelease = async () => {
  const { FIREFOX_VERSION, GITHUB_REPOSITORY, GH_TOKEN } = process.env
  if (!GITHUB_REPOSITORY || !GH_TOKEN) throw new Error('GITHUB_REPOSITORY and GH_TOKEN are required.')

  const requestedVersion = FIREFOX_VERSION?.trim()
  const amoBase = `https://addons.mozilla.org/api/v5/addons/addon/${encodeURIComponent(extensionId)}/`
  const amoUrl = requestedVersion ? `${amoBase}versions/${encodeURIComponent(requestedVersion)}/` : amoBase
  const amoResponse = await request(amoUrl, undefined, true)
  const metadata = amoResponse && await amoResponse.json()
  const approvedVersion = requestedVersion ? metadata : metadata?.current_version
  if (approvedVersion?.file?.status !== 'public') {
    if (requestedVersion) throw new Error(`Firefox ${requestedVersion} is not public on Mozilla yet.`)
    console.log('Mozilla has no public Firefox version to sync.')
    return
  }

  const { version, file } = approvedVersion
  if (requestedVersion && requestedVersion !== version) {
    throw new Error(`Expected Firefox ${requestedVersion}, but Mozilla returned ${version}.`)
  }
  if (!/^sha256:[0-9a-f]{64}$/.test(file.hash)) throw new Error(`Mozilla returned an invalid checksum for ${version}.`)

  const githubHeaders = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${GH_TOKEN}`,
    'X-GitHub-Api-Version': '2022-11-28',
  }
  const releasesUrl = `https://api.github.com/repos/${GITHUB_REPOSITORY}/releases`
  const tag = `v${version}`
  const releaseResponse = await request(`${releasesUrl}/tags/${encodeURIComponent(tag)}`, { headers: githubHeaders }, true)
  const release = releaseResponse && await releaseResponse.json()
  if (!release || release.draft) {
    if (requestedVersion) throw new Error(`GitHub Release ${tag} is not published yet.`)
    console.log(`GitHub Release ${tag} is not published yet.`)
    return
  }

  const assetName = `youran-tab-firefox-${version}-signed.xpi`
  const existingAsset = release.assets.find(({ name }) => name === assetName)
  if (existingAsset?.state === 'uploaded' && existingAsset.digest === file.hash) {
    console.log(`${assetName} is already on ${tag}.`)
    return
  }
  if (existingAsset && (existingAsset.state !== 'starter' || existingAsset.size !== 0)) {
    throw new Error(`${assetName} already exists on ${tag} with a different digest.`)
  }

  const fileUrl = new URL(file.url)
  if (fileUrl.origin !== 'https://addons.mozilla.org') throw new Error('Unexpected Mozilla download origin.')
  const download = await request(fileUrl)
  const bytes = await download.bytes()
  const digest = `sha256:${createHash('sha256').update(bytes).digest('hex')}`
  if (digest !== file.hash) throw new Error(`Mozilla checksum mismatch for ${assetName}.`)
  await verifyManifest(bytes, version)

  if (existingAsset) {
    await request(`${releasesUrl}/assets/${existingAsset.id}`, { method: 'DELETE', headers: githubHeaders }, true)
  }

  const uploadUrl = new URL(`https://uploads.github.com/repos/${GITHUB_REPOSITORY}/releases/${release.id}/assets`)
  uploadUrl.searchParams.set('name', assetName)
  const uploaded = await request(uploadUrl, {
    method: 'POST',
    headers: { ...githubHeaders, 'Content-Type': 'application/octet-stream' },
    body: bytes,
  })
  const asset = await uploaded.json()
  if (asset.state !== 'uploaded' || asset.digest !== digest) {
    throw new Error(`GitHub did not report a matching uploaded asset for ${assetName}.`)
  }
  console.log(`Uploaded ${assetName} to ${tag}.`)
}

await syncFirefoxRelease()

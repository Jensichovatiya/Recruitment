/**
 * Website Builder — asset library.
 * Stores uploaded images as data URLs in localStorage. Designed so the
 * storage backend can later swap to a CDN/blob store — the API surface
 * (`uploadAsset`, `listAssets`, `deleteAsset`, `getAssetUrl`) stays the same.
 */

export interface Asset {
  id: string
  name: string
  type: string         // mime type
  size: number         // bytes (raw, before encoding)
  dataUrl: string      // for now, full data URL — swap to remote URL later
  width?: number
  height?: number
  createdAt: string
}

const INDEX_KEY = 'tracket-website-assets-index'
const BLOB_PREFIX = 'tracket-website-asset-'

/** Per-site asset bucket key. Pass `null` for the global/shared bucket. */
function indexKey(siteId?: string | null) {
  return siteId ? `${INDEX_KEY}-${siteId}` : INDEX_KEY
}
function blobKey(id: string) { return `${BLOB_PREFIX}${id}` }

let _seq = 0
const uid = () => `a${Date.now().toString(36)}${(_seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

/* ── Index ─────────────────────────────────────────────────────────── */

export function listAssets(siteId?: string | null): Asset[] {
  try {
    const stored = localStorage.getItem(indexKey(siteId))
    if (!stored) return []
    const ids: string[] = JSON.parse(stored)
    if (!Array.isArray(ids)) return []
    const out: Asset[] = []
    for (const id of ids) {
      const a = localStorage.getItem(blobKey(id))
      if (a) out.push(JSON.parse(a))
    }
    return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } catch { return [] }
}

function saveIndex(ids: string[], siteId?: string | null): void {
  try { localStorage.setItem(indexKey(siteId), JSON.stringify(ids)) } catch {}
}

export function getAsset(id: string): Asset | null {
  try {
    const a = localStorage.getItem(blobKey(id))
    return a ? JSON.parse(a) : null
  } catch { return null }
}

/**
 * Resolve a stored asset URL to a usable URL. For the localStorage
 * backend this just looks the asset up and returns its dataUrl. If the
 * input isn't an asset id, it's returned as-is (lets you mix uploaded
 * assets with external URLs in the same field).
 */
export function getAssetUrl(idOrUrl: string | undefined | null): string {
  if (!idOrUrl) return ''
  if (idOrUrl.startsWith('asset:')) {
    const id = idOrUrl.slice('asset:'.length)
    const a = getAsset(id)
    return a?.dataUrl || ''
  }
  return idOrUrl
}

export function isAssetRef(s: string | undefined | null): boolean {
  return !!s && s.startsWith('asset:')
}

export function assetRef(id: string): string {
  return `asset:${id}`
}

/* ── Upload ────────────────────────────────────────────────────────── */

/**
 * Read a File into an Asset and persist it. Returns the asset id.
 * Throws if storage is full.
 */
export async function uploadAsset(file: File, siteId?: string | null): Promise<Asset> {
  const dataUrl = await readFileAsDataUrl(file)
  const dims = file.type.startsWith('image/') ? await imageDimensions(dataUrl).catch(() => null) : null
  const asset: Asset = {
    id: uid(),
    name: file.name,
    type: file.type || 'application/octet-stream',
    size: file.size,
    dataUrl,
    width: dims?.width,
    height: dims?.height,
    createdAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(blobKey(asset.id), JSON.stringify(asset))
  } catch (err) {
    throw new Error('Storage full — try a smaller image or remove existing assets.')
  }
  const ids = (() => {
    try {
      const raw = localStorage.getItem(indexKey(siteId))
      return raw ? (JSON.parse(raw) as string[]) : []
    } catch { return [] as string[] }
  })()
  ids.unshift(asset.id)
  saveIndex(ids, siteId)
  return asset
}

export function deleteAsset(id: string, siteId?: string | null): void {
  try {
    localStorage.removeItem(blobKey(id))
    const raw = localStorage.getItem(indexKey(siteId))
    const ids: string[] = raw ? JSON.parse(raw) : []
    saveIndex(ids.filter((x) => x !== id), siteId)
  } catch {}
}

/* ── Helpers ───────────────────────────────────────────────────────── */

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

function imageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = dataUrl
  })
}

/** Approximate total bytes used by all assets (raw size sum). */
export function totalAssetBytes(siteId?: string | null): number {
  return listAssets(siteId).reduce((acc, a) => acc + a.size, 0)
}


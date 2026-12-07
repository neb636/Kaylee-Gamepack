// PR previews (/<repo>/pr-preview/pr-<n>/, set by .github/workflows/preview.yml) never play offline: saving a full copy
// of every preview (about 3,500 files) got GitHub Pages to rate-limit whoever was testing them. Only the main deploy
// registers the offline worker (src/offline/register.ts); scripts/vite-offline.ts writes no sw.js for a preview.

/** Whether a build's base path (vite's `base`, from BASE_PATH) is a PR preview's folder. */
export const isPreviewBase = (base: string) => /\/pr-preview\/[^/]+\/$/.test(base)

/** The cache-name prefix a worker for this folder uses (`FOLDER` in src/offline/sw.js). */
export const cacheFolder = (base: string) => `gamepack:${base}`

/** Forgets what an older build left in this preview's folder: the worker registered for exactly this folder, and this
 *  folder's caches (see ours() in sw.js). Never main's, whose folder contains every preview's. */
export async function forgetPreviewWorker(
  base: string,
  where: { origin: string; serviceWorker?: Pick<ServiceWorkerContainer, 'getRegistrations'>; caches?: Pick<CacheStorage, 'keys' | 'delete'> },
) {
  const scope = new URL(base, where.origin).href
  const folder = cacheFolder(base)
  for (const registration of (await where.serviceWorker?.getRegistrations()) ?? []) {
    if (registration.scope === scope) await registration.unregister()
  }
  for (const name of (await where.caches?.keys()) ?? []) {
    if (name === folder || name.startsWith(`${folder}#`)) await where.caches!.delete(name)
  }
}

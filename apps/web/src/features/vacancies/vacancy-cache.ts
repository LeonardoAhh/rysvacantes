import type { Vacancy } from "./vacancy-types"

export const publicCacheTtlMs = 60_000
const publicCacheMaxEntries = 30

type CachedVacancyList = {
  value: { vacancies: Vacancy[]; total: number }
  savedAt: number
}

const publicListCache = new Map<string, CachedVacancyList>()

function purgeExpiredPublicCache(now = Date.now()) {
  for (const [key, entry] of publicListCache) {
    if (now - entry.savedAt >= publicCacheTtlMs) {
      publicListCache.delete(key)
    }
  }
}

export function getCachedPublicVacancies(key: string) {
  const entry = publicListCache.get(key)
  if (!entry) return undefined
  if (Date.now() - entry.savedAt >= publicCacheTtlMs) {
    publicListCache.delete(key)
    return undefined
  }
  return entry.value
}

export function setCachedPublicVacancies(
  key: string,
  value: { vacancies: Vacancy[]; total: number }
) {
  const now = Date.now()
  purgeExpiredPublicCache(now)
  publicListCache.delete(key)
  publicListCache.set(key, { value, savedAt: now })
  while (publicListCache.size > publicCacheMaxEntries) {
    const oldestKey = publicListCache.keys().next().value
    if (!oldestKey) break
    publicListCache.delete(oldestKey)
  }
}

export function invalidatePublicVacancyCache(key?: string) {
  if (key) {
    publicListCache.delete(key)
    return
  }
  publicListCache.clear()
}

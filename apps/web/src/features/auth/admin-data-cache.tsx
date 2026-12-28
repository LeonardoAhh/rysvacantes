import { createContext, useContext, type ReactNode } from "react"

type CacheEntry = { value: unknown; savedAt: number }

type AdminDataCache = {
  get: <Value>(key: string) => Value | undefined
  set: <Value>(key: string, value: Value) => void
  invalidate: (prefix: string) => void
}

const cacheLifetimeMs = 60_000
const AdminDataCacheContext = createContext<AdminDataCache | null>(null)

function createAdminDataCache(): AdminDataCache {
  const entries = new Map<string, CacheEntry>()
  return {
    get: <Value,>(key: string) => {
      const entry = entries.get(key)
      if (!entry) return undefined
      if (Date.now() - entry.savedAt >= cacheLifetimeMs) {
        entries.delete(key)
        return undefined
      }
      return entry.value as Value
    },
    set: (key, value) => {
      entries.set(key, { value, savedAt: Date.now() })
    },
    invalidate: (prefix) => {
      for (const key of entries.keys()) {
        if (key.startsWith(prefix)) entries.delete(key)
      }
    },
  }
}

// Each admin route mounts its own provider; one store per user keeps data across routes.
const cachesByUser = new Map<string, AdminDataCache>()

export function AdminDataCacheProvider({
  userId,
  children,
}: {
  userId: string
  children: ReactNode
}) {
  let cache = cachesByUser.get(userId)
  if (!cache) {
    cache = createAdminDataCache()
    cachesByUser.set(userId, cache)
  }

  return (
    <AdminDataCacheContext.Provider value={cache}>
      {children}
    </AdminDataCacheContext.Provider>
  )
}

export function useAdminDataCache() {
  return useContext(AdminDataCacheContext)
}

import { useEffect, useState } from "react"
import { useAdminDataCache } from "@/features/auth/admin-data-cache"
import { searchDebounceMs } from "@/lib/motion"
import {
  getCachedPublicVacancies,
  invalidatePublicVacancyCache,
  listVacancies,
  setCachedPublicVacancies,
} from "./vacancy-repository"
import type { Vacancy, VacancyStatus } from "./vacancy-types"

type VacancyPageOptions = {
  scope: "public" | "editor"
  page: number
  search: string
  area?: string
  status?: VacancyStatus
  archived?: boolean
  enabled?: boolean
  pageSize?: number
}

type VacancyPageData = {
  vacancies: Vacancy[]
  total: number
}

type VacancyPageState = VacancyPageData & {
  key: string
  loading: boolean
  error: string | null
}

function readVacancyCache(
  scope: "public" | "editor",
  adminCache: ReturnType<typeof useAdminDataCache>,
  cacheKey: string
) {
  return scope === "editor"
    ? adminCache?.get<VacancyPageData>(cacheKey)
    : getCachedPublicVacancies(cacheKey)
}

export function useVacancyPage({
  scope,
  page,
  search,
  area,
  status,
  archived = false,
  enabled = true,
  pageSize,
}: VacancyPageOptions) {
  const adminCache = useAdminDataCache()
  const [revision, setRevision] = useState(0)
  const cacheKey = `vacancies:page:${JSON.stringify([
    scope,
    page,
    search,
    area,
    status,
    archived,
    pageSize,
  ])}`
  const requestKey = JSON.stringify([
    scope,
    page,
    search,
    area,
    status,
    archived,
    pageSize,
  ])

  const [state, setState] = useState<VacancyPageState>(() => {
    const cached = readVacancyCache(scope, adminCache, cacheKey)
    return {
      key: cached ? requestKey : "",
      vacancies: cached?.vacancies ?? [],
      total: cached?.total ?? 0,
      loading: !cached,
      error: null,
    }
  })

  useEffect(() => {
    if (!enabled) return
    const cached = readVacancyCache(scope, adminCache, cacheKey)
    if (cached) return
    const controller = new AbortController()

    void listVacancies({
      scope,
      page,
      search,
      area,
      status,
      archived,
      signal: controller.signal,
      pageSize,
    })
      .then((result) => {
        if (!controller.signal.aborted) {
          if (scope === "editor") adminCache?.set(cacheKey, result)
          else setCachedPublicVacancies(cacheKey, result)
          setState({ ...result, key: requestKey, loading: false, error: null })
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            key: requestKey,
            vacancies: [],
            total: 0,
            loading: false,
            error:
              error instanceof Error
                ? error.message
                : "No se pudieron consultar las vacantes.",
          })
        }
      })

    return () => controller.abort()
  }, [
    scope,
    page,
    search,
    area,
    status,
    archived,
    enabled,
    revision,
    requestKey,
    pageSize,
    adminCache,
    cacheKey,
  ])

  const cached = readVacancyCache(scope, adminCache, cacheKey)
  const visibleState: VacancyPageState =
    state.key === requestKey || !cached
      ? state
      : { ...cached, key: requestKey, loading: false, error: null }

  return {
    ...visibleState,
    loading: visibleState.loading || visibleState.key !== requestKey,
    error: visibleState.key === requestKey ? visibleState.error : null,
    mutatePage: (updater: (current: VacancyPageData) => VacancyPageData) => {
      setState((current) => {
        const next = updater({
          vacancies: current.vacancies,
          total: current.total,
        })
        if (scope === "editor") {
          adminCache?.invalidate("vacancies:")
          adminCache?.set(cacheKey, next)
        } else {
          invalidatePublicVacancyCache()
          setCachedPublicVacancies(cacheKey, next)
        }
        return {
          ...current,
          ...next,
          key: requestKey,
          loading: false,
          error: null,
        }
      })
    },
    refreshSilently: () => {
      if (scope === "editor") adminCache?.invalidate("vacancies:")
      else invalidatePublicVacancyCache()
      setRevision((current) => current + 1)
    },
    reload: () => {
      if (scope === "editor") adminCache?.invalidate(cacheKey)
      else invalidatePublicVacancyCache(cacheKey)
      setState((current) => ({ ...current, loading: true, error: null }))
      setRevision((current) => current + 1)
    },
  }
}

export function useDebouncedValue(value: string, delay = searchDebounceMs) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])

  return debounced
}

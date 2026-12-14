import { useEffect, useState } from "react"
import { searchDebounceMs } from "@/lib/motion"
import { listPublicVacancies } from "./public-vacancy-api"
import {
  getCachedPublicVacancies,
  invalidatePublicVacancyCache,
  setCachedPublicVacancies,
} from "./vacancy-cache"
import type { Vacancy } from "./vacancy-types"

type PublicVacancyPageOptions = {
  page: number
  search: string
  area?: string
  enabled?: boolean
  pageSize?: number
}

type PublicVacancyPageState = {
  key: string
  vacancies: Vacancy[]
  total: number
  loading: boolean
  error: string | null
}

export function usePublicVacancyPage({
  page,
  search,
  area,
  enabled = true,
  pageSize,
}: PublicVacancyPageOptions) {
  const [revision, setRevision] = useState(0)
  const cacheKey = `vacancies:public:${JSON.stringify([
    page,
    search,
    area,
    pageSize,
  ])}`
  const requestKey = JSON.stringify([page, search, area, revision, pageSize])

  const [state, setState] = useState<PublicVacancyPageState>(() => {
    const cached = getCachedPublicVacancies(cacheKey)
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
    if (getCachedPublicVacancies(cacheKey)) return
    const controller = new AbortController()

    void listPublicVacancies({
      page,
      search,
      area,
      signal: controller.signal,
      pageSize,
    })
      .then((result) => {
        if (!controller.signal.aborted) {
          setCachedPublicVacancies(cacheKey, result)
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
                : "No pudimos cargar las vacantes en este momento. Intenta de nuevo.",
          })
        }
      })

    return () => controller.abort()
  }, [page, search, area, enabled, revision, requestKey, pageSize, cacheKey])

  const cached = getCachedPublicVacancies(cacheKey)
  const visibleState: PublicVacancyPageState =
    state.key === requestKey || !cached
      ? state
      : { ...cached, key: requestKey, loading: false, error: null }

  return {
    ...visibleState,
    loading: visibleState.loading || visibleState.key !== requestKey,
    error: visibleState.key === requestKey ? visibleState.error : null,
    reload: () => {
      invalidatePublicVacancyCache(cacheKey)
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

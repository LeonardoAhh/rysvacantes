import { useCallback, useEffect, useRef, useState } from "react"
import { vacancyQueryParam } from "@/lib/routes"
import { getPublicVacancyById } from "./public-vacancy-api"
import type { Vacancy } from "./vacancy-types"

function readVacancyIdFromUrl() {
  return new URLSearchParams(window.location.search).get(vacancyQueryParam)
}

export function usePublicVacancyDetail(vacancies: readonly Vacancy[]) {
  const [selectedVacancyId, setSelectedVacancyId] = useState<string | null>(
    readVacancyIdFromUrl
  )
  const [fetchedVacancy, setFetchedVacancy] = useState<{
    key: string
    vacancy: Vacancy | null
    error: string | null
  }>({ key: "", vacancy: null, error: null })
  const [detailRevision, setDetailRevision] = useState(0)
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null)

  const listedVacancy = selectedVacancyId
    ? (vacancies.find((item) => item.id === selectedVacancyId) ?? null)
    : null
  const requestKey = selectedVacancyId
    ? `${selectedVacancyId}:${detailRevision}`
    : ""

  useEffect(() => {
    function onPopState() {
      setSelectedVacancyId(readVacancyIdFromUrl())
    }
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  useEffect(() => {
    if (!selectedVacancyId || listedVacancy) return
    const controller = new AbortController()

    void getPublicVacancyById(selectedVacancyId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setFetchedVacancy({
            key: requestKey,
            vacancy: result,
            error: null,
          })
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setFetchedVacancy({
            key: requestKey,
            vacancy: null,
            error:
              error instanceof Error
                ? error.message
                : "No pudimos cargar los detalles de la vacante.",
          })
        }
      })

    return () => controller.abort()
  }, [selectedVacancyId, listedVacancy, requestKey])

  const openDetails = useCallback(
    (vacancy: Vacancy, trigger: HTMLButtonElement | null) => {
      lastTriggerRef.current = trigger
      const url = new URL(window.location.href)
      url.searchParams.set(vacancyQueryParam, vacancy.id)
      window.history.pushState({ vacancySheet: true }, "", url)
      setSelectedVacancyId(vacancy.id)
    },
    []
  )

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    if (nextOpen) return
    const state = window.history.state as { vacancySheet?: boolean } | null
    if (state?.vacancySheet) {
      window.history.back()
      return
    }
    const url = new URL(window.location.href)
    if (url.searchParams.has(vacancyQueryParam)) {
      url.searchParams.delete(vacancyQueryParam)
      window.history.replaceState(window.history.state, "", url)
    }
    setSelectedVacancyId(null)
  }, [])

  const restoreFocus = useCallback((nextOpen: boolean) => {
    if (!nextOpen && lastTriggerRef.current?.isConnected) {
      lastTriggerRef.current.focus()
    }
  }, [])

  const rememberTrigger = useCallback((trigger: HTMLButtonElement | null) => {
    lastTriggerRef.current = trigger
  }, [])

  const isCurrentFetch =
    Boolean(requestKey) && fetchedVacancy.key === requestKey
  const activeVacancy =
    listedVacancy ?? (isCurrentFetch ? fetchedVacancy.vacancy : null)
  const loading =
    Boolean(selectedVacancyId) && !listedVacancy && !isCurrentFetch
  const error =
    selectedVacancyId && !listedVacancy && isCurrentFetch
      ? fetchedVacancy.error
      : null

  return {
    open: Boolean(selectedVacancyId),
    vacancy: activeVacancy,
    loading,
    error,
    openDetails,
    handleOpenChange,
    restoreFocus,
    rememberTrigger,
    retry: () => setDetailRevision((current) => current + 1),
  }
}

import { useCallback, useEffect, useRef, useState } from "react"
import { BriefcaseBusiness, BusFront } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { SearchInput } from "@workspace/ui/components/search-input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { ErrorState } from "@/components/error-state"
import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import "@/components/public-page-shell.css"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
import { routes, vacanciesListAnchorId } from "@/lib/routes"
import { getVacancyJobPostingData } from "@/lib/seo"
import { listPublicAreas, vacancySearchMaxLength } from "./public-vacancy-api"
import {
  useDebouncedValue,
  usePublicVacancyPage,
} from "./use-public-vacancy-page"
import { usePublicVacancyDetail } from "./use-public-vacancy-detail"
import { VacancyListSkeleton } from "./vacancy-list-skeleton"
import { VacancyPagination } from "./vacancy-pagination"
import { PublicVacancyCard } from "./public-vacancy-card"
import { PublicVacancySheet } from "./public-vacancy-sheet"
import { VacancyWhatsAppDialog } from "./vacancy-whatsapp-contact"
import type { Vacancy } from "./vacancy-types"
import "./public-vacancies.css"

const allAreasValue = "all"

export function PublicVacanciesPage() {
  const reducedMotion = useReducedMotion()
  const [search, setSearch] = useState(
    () =>
      new URLSearchParams(window.location.search)
        .get("search")
        ?.slice(0, vacancySearchMaxLength) ?? ""
  )
  const [area, setArea] = useState(allAreasValue)
  const [page, setPage] = useState(0)
  const [areas, setAreas] = useState<string[]>([])
  const [areasError, setAreasError] = useState<string | null>(null)
  const [areasRevision, setAreasRevision] = useState(0)
  const [whatsAppVacancy, setWhatsAppVacancy] = useState<Vacancy | null>(null)
  const listHeadingRef = useRef<HTMLHeadingElement | null>(null)

  const debouncedSearch = useDebouncedValue(search)
  const listing = usePublicVacancyPage({
    page,
    search: debouncedSearch,
    area,
    enabled: search === debouncedSearch,
  })
  const detail = usePublicVacancyDetail(listing.vacancies)
  const loading = listing.loading || search !== debouncedSearch
  const showListSkeleton = loading && listing.vacancies.length === 0
  const hasFilters = Boolean(search.trim()) || area !== allAreasValue
  const swapMotion = reducedMotion
    ? { initial: false as const, transition: instantTransition }
    : {
        initial: { opacity: 0, y: motionDistance.sm },
        exit: { opacity: 0, y: -motionDistance.sm },
        transition: {
          duration: motionDuration.fast,
          ease: motionEase.standard,
        },
      }
  const listingStateKey = listing.error
    ? "error"
    : showListSkeleton
      ? "loading"
      : listing.vacancies.length > 0
        ? `list-${page}`
        : "empty"

  useEffect(() => {
    let active = true
    void listPublicAreas()
      .then((result) => {
        if (!active) return
        setAreas(result)
        setAreasError(null)
      })
      .catch(() => {
        if (active) setAreasError("No se pudieron cargar las áreas.")
      })
    return () => {
      active = false
    }
  }, [areasRevision])

  useEffect(() => {
    const existing = document.querySelector("script[data-vacancy-seo]")
    if (!detail.open || !detail.vacancy) {
      existing?.remove()
      return
    }
    const script =
      existing instanceof HTMLScriptElement
        ? existing
        : document.createElement("script")
    script.type = "application/ld+json"
    script.dataset.vacancySeo = "true"
    script.textContent = JSON.stringify(
      getVacancyJobPostingData(detail.vacancy)
    )
    if (!script.isConnected) document.head.append(script)
    return () => {
      script.remove()
    }
  }, [detail.open, detail.vacancy])

  const openWhatsAppDialog = useCallback(
    (vacancy: Vacancy, trigger: HTMLButtonElement | null) => {
      detail.rememberTrigger(trigger)
      setWhatsAppVacancy(vacancy)
    },
    [detail]
  )

  function handleRetryAll() {
    listing.reload()
    if (areasError) setAreasRevision((current) => current + 1)
  }

  function handlePageChange(nextPage: number) {
    const triggeredByKeyboard =
      document.activeElement?.matches(":focus-visible") ?? false
    setPage(nextPage)
    const heading = listHeadingRef.current
    if (heading) {
      heading.scrollIntoView({ behavior: "instant", block: "start" })
      if (triggeredByKeyboard) heading.focus({ preventScroll: true })
    }
  }

  function clearFilters() {
    setSearch("")
    setArea(allAreasValue)
    setPage(0)
  }

  return (
    <div className="site-page public-vacancies-page">
      <a className="skip-link" href="#vacancies-content">
        Saltar al contenido
      </a>
      <PublicHeader currentPage="vacancies" />

      <main
        className="public-vacancies-main page-container"
        id="vacancies-content"
        tabIndex={-1}
      >
        <header className="public-vacancies-intro">
          <div className="public-vacancies-intro-copy">
            <h1>Vacantes disponibles</h1>
            <p className="public-vacancies-description">
              Consulta puesto, sueldo, horario y turno antes de escribir a
              Reclutamiento.
            </p>
          </div>
          <a className="public-vacancies-transport-link" href={routes.transport}>
            <BusFront aria-hidden="true" />
            <span>Ver rutas de transporte</span>
          </a>
        </header>

        <section
          aria-busy={loading}
          aria-labelledby={vacanciesListAnchorId}
          className="public-vacancies-listing"
        >
          <div className="public-vacancies-toolbar">
            <h2
              className="sr-only"
              id={vacanciesListAnchorId}
              ref={listHeadingRef}
              tabIndex={-1}
            >
              Listado de vacantes
            </h2>

            <div className="public-filter-bar">
              <div className="public-filter-field">
                <label
                  className="public-filter-label"
                  htmlFor="public-vacancies-search"
                >
                  Buscar puesto
                </label>
                <SearchInput
                  id="public-vacancies-search"
                  maxLength={vacancySearchMaxLength}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setPage(0)
                  }}
                  onClear={() => {
                    setSearch("")
                    setPage(0)
                  }}
                  placeholder="Ej. operador, almacén, calidad"
                  value={search}
                />
              </div>

              <div className="public-filter-field">
                <label
                  className="public-filter-label"
                  htmlFor="public-vacancies-area"
                >
                  Área
                </label>
                <Select
                  onValueChange={(value) => {
                    if (typeof value === "string") {
                      setArea(value)
                      setPage(0)
                    }
                  }}
                  value={area}
                >
                  <SelectTrigger id="public-vacancies-area">
                    <SelectValue>
                      {area === allAreasValue ? "Todas las áreas" : area}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Áreas</SelectLabel>
                      <SelectItem value={allAreasValue}>
                        Todas las áreas
                      </SelectItem>
                      {areas.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {areasError && !listing.error && (
                  <p className="public-vacancies-field-note" role="status">
                    {areasError}
                  </p>
                )}
              </div>
            </div>

            {!listing.error && (
              <div
                aria-live="polite"
                className="public-vacancies-count tabular-nums"
              >
                {showListSkeleton ? (
                  <Skeleton className="public-vacancies-count-skeleton" />
                ) : (
                  <AnimatePresence initial={false} mode="wait">
                    <motion.span
                      animate={{ opacity: 1, y: 0 }}
                      key={listing.total}
                      style={{ display: "inline-block" }}
                      {...swapMotion}
                    >
                      {listing.total}{" "}
                      {listing.total === 1 ? "vacante" : "vacantes"}
                    </motion.span>
                  </AnimatePresence>
                )}
              </div>
            )}
          </div>

          <AnimatePresence initial={false} mode="wait">
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              key={listingStateKey}
              {...swapMotion}
            >
              {listing.error ? (
                <ErrorState
                  className="public-vacancies-error"
                  message={listing.error}
                  onRetry={handleRetryAll}
                  secondaryHref={routes.contact}
                  secondaryLabel="Hablar con Reclutamiento"
                />
              ) : showListSkeleton ? (
                <VacancyListSkeleton className="public-vacancies-grid" />
              ) : listing.vacancies.length > 0 ? (
                <ul
                  className="public-vacancies-grid"
                  data-busy={loading ? "" : undefined}
                  inert={loading}
                >
                  {listing.vacancies.map((vacancy, index) => (
                    <PublicVacancyCard
                      index={index}
                      key={vacancy.id}
                      onOpenDetails={detail.openDetails}
                      onOpenWhatsApp={openWhatsAppDialog}
                      vacancy={vacancy}
                    />
                  ))}
                </ul>
              ) : (
                <Empty className="public-vacancies-empty">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <BriefcaseBusiness aria-hidden="true" />
                    </EmptyMedia>
                    <EmptyTitle>
                      {hasFilters
                        ? "No encontramos vacantes con esos filtros"
                        : "No hay vacantes publicadas por ahora"}
                    </EmptyTitle>
                    <EmptyDescription>
                      {hasFilters
                        ? "Prueba con otra búsqueda, cambia el área o limpia los filtros."
                        : "Puedes escribir a Reclutamiento para consultar próximas aperturas."}
                    </EmptyDescription>
                  </EmptyHeader>
                  {hasFilters ? (
                    <Button
                      onClick={clearFilters}
                      size="lg"
                      type="button"
                      variant="outline"
                    >
                      Limpiar filtros
                    </Button>
                  ) : (
                    <a className="public-text-link" href={routes.contact}>
                      Hablar con Reclutamiento
                    </a>
                  )}
                </Empty>
              )}
            </motion.div>
          </AnimatePresence>

          {!showListSkeleton && !listing.error && (
            <VacancyPagination
              busy={loading}
              onPageChange={handlePageChange}
              page={page}
              total={listing.total}
            />
          )}
        </section>
      </main>

      <PublicVacancySheet
        error={detail.error}
        loading={detail.loading}
        onOpenChange={detail.handleOpenChange}
        onOpenChangeComplete={detail.restoreFocus}
        onRetry={detail.retry}
        open={detail.open}
        vacancy={detail.vacancy}
      />

      <VacancyWhatsAppDialog
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setWhatsAppVacancy(null)
        }}
        onOpenChangeComplete={detail.restoreFocus}
        open={Boolean(whatsAppVacancy)}
        vacancy={whatsAppVacancy}
      />

      <PublicFooter />
    </div>
  )
}

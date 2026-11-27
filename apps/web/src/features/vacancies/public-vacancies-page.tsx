import { useEffect, useState } from "react"
import { BriefcaseBusiness, BusFront } from "lucide-react"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { PageBackground } from "@workspace/ui/components/page-background"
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
import { PublicFooter } from "@/components/public-footer"
import "@/components/public-page-shell.css"
import { LandingHeader } from "@/features/landing/landing-header"
import { routes, vacanciesListAnchorId } from "@/lib/routes"
import { listPublicAreas } from "./vacancy-repository"
import { useDebouncedValue, useVacancyPage } from "./use-vacancy-page"
import { VacancyListSkeleton } from "./vacancy-list-skeleton"
import { VacancyPagination } from "./vacancy-pagination"
import { PublicVacancyCard } from "./public-vacancy-card"
import "./public-vacancies.css"

export function PublicVacanciesPage() {
  const [search, setSearch] = useState(
    () =>
      new URLSearchParams(window.location.search).get("search")?.slice(0, 80) ??
      ""
  )
  const [area, setArea] = useState("all")
  const [page, setPage] = useState(0)
  const [areas, setAreas] = useState<string[]>([])
  const [areasError, setAreasError] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search)
  const listing = useVacancyPage({
    scope: "public",
    page,
    search: debouncedSearch,
    area,
    enabled: search === debouncedSearch,
  })
  const loading = listing.loading || search !== debouncedSearch
  const showListSkeleton = loading && listing.vacancies.length === 0
  const hasFilters = Boolean(search.trim()) || area !== "all"

  useEffect(() => {
    let active = true
    void listPublicAreas()
      .then((result) => active && setAreas(result))
      .catch(() => {
        if (active) setAreasError("No se pudieron cargar las áreas.")
      })
    return () => {
      active = false
    }
  }, [])

  function clearFilters() {
    setSearch("")
    setArea("all")
    setPage(0)
  }

  return (
    <div className="site-page public-vacancies-page">
      <PageBackground />
      <a className="skip-link" href="#vacancies-content">
        Saltar al contenido
      </a>
      <LandingHeader currentPage="vacancies" />

      <main
        className="public-vacancies-main page-container"
        id="vacancies-content"
        tabIndex={-1}
      >
        <header className="public-vacancies-intro">
          <div className="public-vacancies-intro-copy">
            <h1>Vacantes disponibles</h1>
            <p className="public-vacancies-description">
              Revisa puesto, turno, sueldo, horario y requisitos antes de
              escribir a Reclutamiento.
            </p>
          </div>
          <div className="public-vacancies-transport-box">
            <a className="public-text-link" href={routes.transport}>
              <BusFront aria-hidden="true" />
              Consultar rutas de transporte
            </a>
            <p className="public-vacancies-transport-note">
              Revisa las paradas y confirma con Reclutamiento la disponibilidad
              para tu turno.
            </p>
          </div>
        </header>

        <section
          aria-busy={loading}
          aria-labelledby={vacanciesListAnchorId}
          className="public-vacancies-listing"
        >
          <div className="public-vacancies-toolbar">
            <div className="public-vacancies-results-heading">
              <h2 id={vacanciesListAnchorId}>Resultados</h2>
              <div
                aria-live="polite"
                className="public-vacancies-count tabular-nums"
              >
                {showListSkeleton ? (
                  <Skeleton className="public-vacancies-count-skeleton" />
                ) : (
                  <>
                    {listing.total}{" "}
                    {listing.total === 1 ? "vacante" : "vacantes"}
                  </>
                )}
              </div>
            </div>

            <div className="public-vacancies-filters">
              <div className="public-vacancies-field">
                <label
                  className="public-vacancies-field-label"
                  htmlFor="public-vacancies-search"
                >
                  Buscar puesto
                </label>
                <SearchInput
                  id="public-vacancies-search"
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

              <div className="public-vacancies-field public-vacancies-area-filter">
                <label
                  className="public-vacancies-field-label"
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
                  <SelectTrigger
                    aria-label="Filtrar por área"
                    id="public-vacancies-area"
                  >
                    <SelectValue>
                      {area === "all" ? "Todas las áreas" : area}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Áreas</SelectLabel>
                      <SelectItem value="all">Todas las áreas</SelectItem>
                      {areas.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {(listing.error || areasError) && (
            <Alert
              className="public-vacancies-error"
              role="alert"
              variant="destructive"
            >
              <AlertDescription className="public-vacancies-error-body">
                <span>{listing.error || areasError}</span>
                {listing.error && (
                  <Button
                    onClick={listing.reload}
                    size="lg"
                    type="button"
                    variant="outline"
                  >
                    Reintentar
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          )}

          {showListSkeleton ? (
            <VacancyListSkeleton className="public-vacancies-grid" />
          ) : listing.error ? null : listing.vacancies.length > 0 ? (
            <ul className="public-vacancies-grid" inert={loading}>
              {listing.vacancies.map((vacancy) => (
                <PublicVacancyCard key={vacancy.id} vacancy={vacancy} />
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

          {!showListSkeleton && !listing.error && (
            <VacancyPagination
              busy={loading}
              onPageChange={setPage}
              page={page}
              total={listing.total}
            />
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}

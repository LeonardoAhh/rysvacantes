import { useMemo, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { PageBackground } from "@workspace/ui/components/page-background"
import { SearchInput } from "@workspace/ui/components/search-input"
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
import { routes } from "@/lib/routes"
import { transportRoutes, transportShifts } from "./transport-routes"
import { TransportRouteCard } from "./transport-route-card"
import "./transport-page.css"

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-MX")
}

export function TransportPage() {
  const [query, setQuery] = useState("")
  const [shift, setShift] = useState<number | null>(null)
  const [routeDisclosure, setRouteDisclosure] = useState<{
    query: string
    shift: number | null
    routeId: string | null
  }>({ query: "", shift: null, routeId: null })
  const normalizedQuery = normalizeSearch(query.trim())

  const matchingRoutes = useMemo(
    () =>
      transportRoutes
        .map((route) => ({
          ...route,
          visibleStops: route.stops
            .map((stop, index) => ({ stop, index }))
            .filter(
              ({ stop }) =>
                (!normalizedQuery ||
                  normalizeSearch(
                    `${route.name} ${stop.area} ${stop.reference}`
                  ).includes(normalizedQuery)) &&
                (shift === null || stop.times[shift] !== null)
            ),
        }))
        .filter((route) => route.visibleStops.length > 0),
    [normalizedQuery, shift]
  )

  const hasActiveFilter = Boolean(normalizedQuery || shift !== null)
  const filterChanged =
    routeDisclosure.query !== normalizedQuery || routeDisclosure.shift !== shift
  const openRouteId = filterChanged
    ? hasActiveFilter
      ? (matchingRoutes[0]?.id ?? null)
      : null
    : routeDisclosure.routeId

  function clearFilters() {
    setQuery("")
    setShift(null)
    setRouteDisclosure({ query: "", shift: null, routeId: null })
  }

  return (
    <div className="site-page transport-page">
      <PageBackground />
      <a className="skip-link" href="#transport-content">
        Saltar al contenido
      </a>
      <LandingHeader currentPage="transport" />

      <main
        className="transport-main page-container"
        id="transport-content"
        tabIndex={-1}
      >
        <header className="transport-intro">
          <h1>Rutas de transporte</h1>
          <p>
            Consulta las paradas y horarios vigentes de cada ruta por turno.
          </p>
        </header>

        <section
          aria-label="Filtrar rutas y paradas"
          className="transport-search-panel"
        >
          <div className="transport-field">
            <label className="transport-field-label" htmlFor="transport-search">
              Buscar colonia o referencia
            </label>
            <SearchInput
              id="transport-search"
              onChange={(event) => setQuery(event.target.value)}
              onClear={() => setQuery("")}
              placeholder="Ej. Pie de la Cuesta, Santa Rosa, Oxxo"
              value={query}
            />
          </div>

          <div className="transport-field transport-shift-filter">
            <label className="transport-field-label" htmlFor="transport-shift">
              Turno
            </label>
            <Select
              onValueChange={(value) => {
                if (typeof value === "string") {
                  setShift(value === "all" ? null : Number(value))
                }
              }}
              value={shift === null ? "all" : String(shift)}
            >
              <SelectTrigger
                aria-label="Filtrar por turno"
                id="transport-shift"
              >
                <SelectValue>
                  {shift === null ? "Todos los turnos" : transportShifts[shift]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Turnos</SelectLabel>
                  <SelectItem value="all">Todos los turnos</SelectItem>
                  {transportShifts.map((label, index) => (
                    <SelectItem key={label} value={String(index)}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </section>

        <div aria-live="polite" className="transport-result-count tabular-nums">
          {matchingRoutes.length}{" "}
          {matchingRoutes.length === 1 ? "ruta" : "rutas"} disponibles
        </div>

        {matchingRoutes.length > 0 ? (
          <div className="transport-routes">
            {matchingRoutes.map((route) => {
              const isOpen = openRouteId === route.id
              return (
                <TransportRouteCard
                  isFiltered={hasActiveFilter}
                  isOpen={isOpen}
                  key={route.id}
                  onToggle={() =>
                    setRouteDisclosure({
                      query: normalizedQuery,
                      shift,
                      routeId: isOpen ? null : route.id,
                    })
                  }
                  route={route}
                  shift={shift}
                />
              )
            })}
          </div>
        ) : (
          <div className="transport-empty" role="status">
            <p>
              No encontramos paradas con esos filtros. Prueba con otra colonia,
              referencia o turno.
            </p>
            <Button
              onClick={clearFilters}
              size="lg"
              type="button"
              variant="outline"
            >
              Limpiar filtros
            </Button>
          </div>
        )}

        <aside className="transport-note">
          <p>
            Los horarios corresponden a las rutas actuales. Confirma con
            Reclutamiento cualquier duda sobre tu parada o turno.
          </p>
          <a className="public-text-link" href={routes.contact}>
            Contactar a Reclutamiento
          </a>
        </aside>
      </main>

      <PublicFooter />
    </div>
  )
}

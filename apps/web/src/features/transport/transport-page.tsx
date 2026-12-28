import { useEffect, useMemo, useState } from "react"
import { BusFront } from "lucide-react"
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
import { PublicHeader } from "@/components/public-header"
import "@/components/public-page-shell.css"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
import { routes } from "@/lib/routes"
import { normalizeText } from "@/lib/text"
import {
  getSiteSettings,
  useSiteSettings,
} from "@/features/settings/site-settings-store"
import { transportShifts, type TransportRoute } from "./transport-routes"
import { TransportRouteCard } from "./transport-route-card"
import "./transport-page.css"

const transportSearchMaxLength = 80
const allShiftsValue = "all"

function parseShiftParam(value: string | null): number | null {
  if (!value) return null
  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed)) return null
  const index = parsed - 1
  return index >= 0 && index < transportShifts.length ? index : null
}

function getHashRouteId() {
  const raw = window.location.hash.replace(/^#/, "").trim()
  return getSiteSettings().transport.routes.some((route) => route.id === raw)
    ? raw
    : null
}

function readInitialTransportState() {
  const params = new URLSearchParams(window.location.search)
  const query = (params.get("q") ?? "").slice(0, transportSearchMaxLength)
  const shift = parseShiftParam(params.get("turno"))
  const hashRouteId = getHashRouteId()
  return { query, shift, hashRouteId }
}

function filterRoutes(
  routes: readonly TransportRoute[],
  normalizedQuery: string,
  shift: number | null
) {
  return routes
    .map((route) => ({
      ...route,
      visibleStops: route.stops
        .map((stop, index) => ({ stop, index }))
        .filter(
          ({ stop }) =>
            (!normalizedQuery ||
              normalizeText(
                `${route.code} ${route.name} ${stop.area} ${stop.reference}`
              ).includes(normalizedQuery)) &&
            (shift === null || stop.times[shift] !== null)
        ),
    }))
    .filter((route) => route.visibleStops.length > 0)
}

export function TransportPage() {
  const reducedMotion = useReducedMotion()
  const transportRoutes = useSiteSettings().transport.routes
  const initial = useMemo(() => readInitialTransportState(), [])
  const [query, setQuery] = useState(initial.query)
  const [shift, setShift] = useState<number | null>(initial.shift)
  const [openRouteIds, setOpenRouteIds] = useState<string[]>(() => {
    if (initial.hashRouteId) return [initial.hashRouteId]
    const initialNormalized = normalizeText(initial.query)
    if (initialNormalized || initial.shift !== null) {
      const first = filterRoutes(
        getSiteSettings().transport.routes,
        initialNormalized,
        initial.shift
      )[0]
      return first ? [first.id] : []
    }
    return []
  })

  const normalizedQuery = normalizeText(query)
  const matchingRoutes = useMemo(
    () => filterRoutes(transportRoutes, normalizedQuery, shift),
    [transportRoutes, normalizedQuery, shift]
  )

  const hasActiveFilter = Boolean(normalizedQuery || shift !== null)
  const totalVisibleStops = useMemo(
    () =>
      matchingRoutes.reduce((sum, route) => sum + route.visibleStops.length, 0),
    [matchingRoutes]
  )

  useEffect(() => {
    const url = new URL(window.location.href)
    if (query.trim()) url.searchParams.set("q", query.trim())
    else url.searchParams.delete("q")

    if (shift !== null) url.searchParams.set("turno", String(shift + 1))
    else url.searchParams.delete("turno")

    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, "", url)
    }
  }, [query, shift])

  useEffect(() => {
    function onHashChange() {
      const hashRouteId = getHashRouteId()
      if (!hashRouteId) return
      setOpenRouteIds((current) =>
        current.includes(hashRouteId) ? current : [...current, hashRouteId]
      )
    }

    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  function applyFilterUpdate(nextQuery: string, nextShift: number | null) {
    setQuery(nextQuery)
    setShift(nextShift)
    const nextNormalized = normalizeText(nextQuery)
    if (nextNormalized || nextShift !== null) {
      const nextMatches = filterRoutes(
        transportRoutes,
        nextNormalized,
        nextShift
      )
      setOpenRouteIds(nextMatches[0] ? [nextMatches[0].id] : [])
    } else {
      setOpenRouteIds([])
    }
  }

  function toggleRoute(routeId: string) {
    setOpenRouteIds((current) => {
      const isOpen = current.includes(routeId)
      const next = isOpen
        ? current.filter((id) => id !== routeId)
        : [...current, routeId]

      const url = new URL(window.location.href)
      if (!isOpen) {
        url.hash = routeId
      } else if (url.hash === `#${routeId}`) {
        url.hash = next[next.length - 1] ? `#${next[next.length - 1]}` : ""
      }
      if (url.href !== window.location.href) {
        window.history.replaceState(window.history.state, "", url)
      }
      return next
    })
  }

  function clearFilters() {
    applyFilterUpdate("", null)
  }

  const routeNoun = matchingRoutes.length === 1 ? "ruta" : "rutas"
  const stopNoun = totalVisibleStops === 1 ? "parada" : "paradas"
  const resultSummary = hasActiveFilter
    ? `${totalVisibleStops} ${stopNoun} en ${matchingRoutes.length} ${routeNoun}`
    : `${matchingRoutes.length} ${routeNoun} disponibles`

  return (
    <div className="site-page transport-page">
      <a className="skip-link" href="#transport-content">
        Saltar al contenido
      </a>
      <PublicHeader currentPage="transport" />

      <main
        className="page-main page-container"
        id="transport-content"
        tabIndex={-1}
      >
        <header className="transport-intro">
          <h1>Rutas de transporte</h1>
          <p>
            Solo para personal contratado. Consulta las paradas y horarios de
            cada ruta por turno.
          </p>
        </header>

        <section
          aria-label="Filtrar rutas y paradas"
          className="filter-bar transport-search-panel"
          id="transport-filters"
        >
          <div className="filter-field">
            <label className="filter-label" htmlFor="transport-search">
              Buscar colonia o referencia
            </label>
            <SearchInput
              id="transport-search"
              maxLength={transportSearchMaxLength}
              onChange={(event) => applyFilterUpdate(event.target.value, shift)}
              onClear={() => applyFilterUpdate("", shift)}
              placeholder="Ej. Pie de la Cuesta, Santa Rosa, Oxxo"
              value={query}
            />
          </div>

          <div className="filter-field">
            <label className="filter-label" htmlFor="transport-shift">
              Turno
            </label>
            <Select
              onValueChange={(value) => {
                if (typeof value === "string") {
                  applyFilterUpdate(
                    query,
                    value === allShiftsValue ? null : Number(value)
                  )
                }
              }}
              value={shift === null ? allShiftsValue : String(shift)}
            >
              <SelectTrigger id="transport-shift">
                <SelectValue>
                  {shift === null ? "Todos los turnos" : transportShifts[shift]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Turnos</SelectLabel>
                  <SelectItem value={allShiftsValue}>
                    Todos los turnos
                  </SelectItem>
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
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              animate={{ opacity: 1, y: 0 }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, y: -motionDistance.sm }
              }
              initial={
                reducedMotion ? false : { opacity: 0, y: motionDistance.sm }
              }
              key={resultSummary}
              className="inline-block"
              transition={
                reducedMotion
                  ? instantTransition
                  : {
                      duration: motionDuration.fast,
                      ease: motionEase.standard,
                    }
              }
            >
              {resultSummary}
            </motion.span>
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false} mode="wait">
          {matchingRoutes.length > 0 ? (
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="transport-routes"
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, y: -motionDistance.sm }
              }
              initial={
                reducedMotion ? false : { opacity: 0, y: motionDistance.sm }
              }
              key="routes"
              transition={
                reducedMotion
                  ? instantTransition
                  : {
                      duration: motionDuration.fast,
                      ease: motionEase.emphasized,
                    }
              }
            >
              {matchingRoutes.map((route) => {
                const isOpen = openRouteIds.includes(route.id)
                return (
                  <TransportRouteCard
                    isFiltered={hasActiveFilter}
                    isOpen={isOpen}
                    key={route.id}
                    onToggle={() => toggleRoute(route.id)}
                    route={route}
                    searchQuery={normalizedQuery}
                    shift={shift}
                  />
                )
              })}
              {matchingRoutes.length >= 4 && (
                <a className="text-link" href="#transport-filters">
                  Volver a filtros
                </a>
              )}
            </motion.div>
          ) : (
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, y: -motionDistance.sm }
              }
              initial={
                reducedMotion ? false : { opacity: 0, y: motionDistance.sm }
              }
              key="empty"
              transition={
                reducedMotion
                  ? instantTransition
                  : {
                      duration: motionDuration.fast,
                      ease: motionEase.emphasized,
                    }
              }
            >
              <Empty className="transport-empty-width">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <BusFront aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>
                    No encontramos paradas con esos filtros
                  </EmptyTitle>
                  <EmptyDescription>
                    Prueba con otra colonia, referencia o turno.
                  </EmptyDescription>
                </EmptyHeader>
                <Button
                  onClick={clearFilters}
                  size="lg"
                  type="button"
                  variant="outline"
                >
                  Limpiar filtros
                </Button>
              </Empty>
            </motion.div>
          )}
        </AnimatePresence>

        <aside className="surface-panel transport-note">
          <p>
            Confirma con Reclutamiento cualquier duda sobre tu parada o turno.
          </p>
          <a className="text-link" href={routes.contact}>
            Hablar con Reclutamiento
          </a>
        </aside>
      </main>

      <PublicFooter />
    </div>
  )
}

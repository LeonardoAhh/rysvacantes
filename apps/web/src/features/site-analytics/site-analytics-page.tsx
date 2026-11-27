import { useCallback, useEffect, useId, useRef, useState } from "react"
import { AlertCircle } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { PageBackground } from "@workspace/ui/components/page-background"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { AdminSidebar } from "@/components/admin-sidebar"
import { useAdminDataCache } from "@/features/auth/admin-data-cache"
import { routes } from "@/lib/routes"
import {
  getSiteVisitSummary,
  type SiteVisitPeriod,
  type SiteVisitSummary,
} from "./site-analytics"
import { SiteAnalyticsChart } from "./site-analytics-chart"
import "./site-analytics-page.css"

const siteLaunchDate = "2026-10-16"
const numberFormat = new Intl.NumberFormat("es-MX")
const launchDateLabel = new Intl.DateTimeFormat("es-MX", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${siteLaunchDate}T00:00:00Z`))

export function SiteAnalyticsPage() {
  const cache = useAdminDataCache()
  const periodSelectId = useId()
  const [period, setPeriod] = useState<SiteVisitPeriod>("all")
  const [summaries, setSummaries] = useState<
    Partial<Record<SiteVisitPeriod, SiteVisitSummary>>
  >(() => {
    const initial = cache?.get<SiteVisitSummary>("analytics:all")
    return initial ? { all: initial } : {}
  })
  const summary =
    summaries[period] ??
    cache?.get<SiteVisitSummary>(`analytics:${period}`) ??
    null
  const [error, setError] = useState<{
    period: SiteVisitPeriod
    message: string
  } | null>(null)
  const [loading, setLoading] = useState(
    () => !cache?.get<SiteVisitSummary>("analytics:all")
  )
  const requestId = useRef(0)
  const controllerRef = useRef<AbortController | null>(null)
  const currentError = error?.period === period ? error.message : null
  const pending = loading || (!summary && !currentError)
  const totalInteractions = summary
    ? summary.events.reduce((sum, event) => sum + event.clicks, 0)
    : undefined

  const load = useCallback(
    async (force = false) => {
      controllerRef.current?.abort()
      const request = ++requestId.current
      const cached = force
        ? undefined
        : cache?.get<SiteVisitSummary>(`analytics:${period}`)
      if (cached) {
        setSummaries((current) => ({ ...current, [period]: cached }))
        setError(null)
        setLoading(false)
        return
      }
      const controller = new AbortController()
      controllerRef.current = controller
      setLoading(true)
      setError(null)
      try {
        const result = await getSiteVisitSummary(period, controller.signal)
        if (!controller.signal.aborted && request === requestId.current) {
          cache?.set(`analytics:${period}`, result)
          setSummaries((current) => ({ ...current, [period]: result }))
        }
      } catch (cause) {
        if (!controller.signal.aborted && request === requestId.current) {
          setError({
            period,
            message:
              cause instanceof Error
                ? cause.message
                : "No pudimos cargar las estadísticas.",
          })
        }
      } finally {
        if (!controller.signal.aborted && request === requestId.current) {
          setLoading(false)
        }
      }
    },
    [cache, period]
  )

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0)
    return () => {
      requestId.current += 1
      controllerRef.current?.abort()
      window.clearTimeout(timer)
    }
  }, [load])

  return (
    <div className="site-analytics-page">
      <PageBackground />
      <a className="skip-link" href="#analytics-content">
        Saltar al contenido
      </a>
      <div className="admin-layout">
        <AdminSidebar activePath={routes.analytics} />
        <main
          className="site-analytics-main admin-content"
          id="analytics-content"
          tabIndex={-1}
        >
          <header className="site-analytics-intro">
            <div className="site-analytics-intro-copy">
              <h1>Visitas al sitio</h1>
              <p className="site-analytics-description">
                Actividad diaria de las páginas públicas{" "}
                {period === "all"
                  ? "desde el primer registro, incluido hoy."
                  : `durante los últimos ${period} días, incluido hoy.`}
              </p>
              <Badge
                className="site-analytics-launch-badge"
                variant="secondary"
              >
                Sitio publicado ·{" "}
                <time dateTime={siteLaunchDate}>{launchDateLabel}</time>
              </Badge>
            </div>

            <div className="site-analytics-period-field">
              <label
                className="site-analytics-period-label"
                htmlFor={periodSelectId}
              >
                Periodo
              </label>
              <Select
                onValueChange={(value) => {
                  if (value === "all") setPeriod("all")
                  if (value === "7") setPeriod(7)
                  if (value === "30") setPeriod(30)
                }}
                value={String(period)}
              >
                <SelectTrigger
                  aria-label="Periodo de estadísticas"
                  className="site-analytics-period-trigger"
                  id={periodSelectId}
                >
                  <SelectValue>
                    {period === "all" ? "Desde el inicio" : `${period} días`}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Periodo</SelectLabel>
                    <SelectItem value="all">Desde el inicio</SelectItem>
                    <SelectItem value="7">7 días</SelectItem>
                    <SelectItem value="30">30 días</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </header>

          {pending && (
            <span className="sr-only" role="status">
              Actualizando estadísticas
            </span>
          )}

          {currentError && (
            <div className="site-analytics-error" role="alert">
              <div className="site-analytics-error-copy">
                <AlertCircle aria-hidden="true" />
                <p>{currentError}</p>
              </div>
              <Button
                onClick={() => void load(true)}
                size="lg"
                type="button"
                variant="outline"
              >
                Reintentar
              </Button>
            </div>
          )}

          <section
            aria-label="Resumen del periodo"
            className="site-analytics-summary"
          >
            <article className="site-analytics-stat">
              <span className="site-analytics-stat-label">
                Vistas del periodo
              </span>
              {summary ? (
                <strong className="tabular-nums">
                  {numberFormat.format(summary.totalViews)}
                </strong>
              ) : pending ? (
                <Skeleton
                  aria-hidden="true"
                  className="site-analytics-number-skeleton"
                />
              ) : (
                <strong>Sin datos</strong>
              )}
              <div className="site-analytics-stat-note tabular-nums">
                <span>Vistas hoy: </span>
                {summary ? (
                  numberFormat.format(summary.todayViews)
                ) : pending ? (
                  <Skeleton
                    aria-hidden="true"
                    className="site-analytics-inline-skeleton"
                  />
                ) : (
                  "Sin datos"
                )}
              </div>
            </article>

            <article className="site-analytics-stat">
              <span className="site-analytics-stat-label">
                Visitantes aprox.
              </span>
              {summary ? (
                <strong className="tabular-nums">
                  {numberFormat.format(summary.uniqueVisitors)}
                </strong>
              ) : pending ? (
                <Skeleton
                  aria-hidden="true"
                  className="site-analytics-number-skeleton"
                />
              ) : (
                <strong>Sin datos</strong>
              )}
              <p className="site-analytics-stat-note">
                Navegadores únicos estimados
              </p>
            </article>

            <article className="site-analytics-stat">
              <span className="site-analytics-stat-label">Interacciones</span>
              {totalInteractions !== undefined ? (
                <strong className="tabular-nums">
                  {numberFormat.format(totalInteractions)}
                </strong>
              ) : pending ? (
                <Skeleton
                  aria-hidden="true"
                  className="site-analytics-number-skeleton"
                />
              ) : (
                <strong>Sin datos</strong>
              )}
              <p className="site-analytics-stat-note">
                Clics registrados en acciones públicas
              </p>
            </article>
          </section>

          <SiteAnalyticsChart
            error={Boolean(currentError)}
            pending={pending}
            summary={summary}
          />
        </main>
      </div>
    </div>
  )
}

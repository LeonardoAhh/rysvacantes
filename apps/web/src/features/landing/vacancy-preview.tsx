import type { CSSProperties } from "react"
import { ArrowUpRight, MapPin } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ErrorState } from "@/components/error-state"
import { usePublicVacancyPage } from "@/features/vacancies/use-public-vacancy-page"
import {
  formatVacancyPay,
  isMeaningfulVacancyDetail,
} from "@/features/vacancies/vacancy-types"
import { instantTransition, motionDuration, motionEase } from "@/lib/motion"
import { routes, vacancyQueryParam } from "@/lib/routes"
import "./vacancy-preview.css"

const homeVacancyCount = 3
const homeVacancySkeletonItems = Array.from(
  { length: homeVacancyCount },
  (_, index) => index
)

export function VacancyPreview() {
  const reducedMotion = useReducedMotion()
  const { vacancies, loading, error, reload } = usePublicVacancyPage({
    page: 0,
    search: "",
    pageSize: homeVacancyCount,
  })
  const previewState =
    loading && vacancies.length === 0
      ? "loading"
      : error
        ? "error"
        : vacancies.length
          ? "list"
          : "empty"

  return (
    <section
      aria-busy={loading}
      aria-labelledby="home-vacancies-title"
      className="home-vacancies page-container"
    >
      <div className="home-vacancies-heading">
        <h2 id="home-vacancies-title">Vacantes disponibles</h2>
        <a className="text-link" href={routes.vacancies}>
          Ver todas las vacantes
        </a>
      </div>

      <AnimatePresence initial={false} mode="wait">
        <motion.div
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          initial={reducedMotion ? false : { opacity: 0 }}
          key={previewState}
          transition={
            reducedMotion
              ? instantTransition
              : { duration: motionDuration.fast, ease: motionEase.emphasized }
          }
        >
          {previewState === "loading" ? (
            <div role="status">
              <span className="sr-only">Cargando vacantes disponibles</span>
              <ul aria-hidden="true" className="home-vacancy-grid">
                {homeVacancySkeletonItems.map((index) => (
                  <li key={index}>
                    {/* Same layout classes as the card below, so it keeps its size. */}
                    <div className="surface-card home-vacancy-card home-vacancy-skeleton-card">
                      <div className="home-vacancy-head">
                        <span className="home-vacancy-meta">
                          <Skeleton className="skeleton-line w-1/2" />
                        </span>
                        <Skeleton className="skeleton-line skeleton-text-lg w-3/4" />
                        <span className="home-vacancy-location">
                          <Skeleton className="home-vacancy-sk-icon" />
                          <Skeleton className="skeleton-line w-2/3" />
                        </span>
                      </div>
                      <div className="home-vacancy-footer">
                        <span className="home-vacancy-pay">
                          <Skeleton className="skeleton-line w-20" />
                          <Skeleton className="skeleton-line skeleton-text-base w-28" />
                        </span>
                        <span className="home-vacancy-open">
                          <Skeleton className="skeleton-line w-20" />
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : previewState === "error" ? (
            <ErrorState
              message="No pudimos cargar las vacantes en este momento. Intenta de nuevo o escribe directo a Reclutamiento."
              onRetry={reload}
              secondaryHref={routes.contact}
              secondaryLabel="Hablar con Reclutamiento"
            />
          ) : previewState === "list" ? (
            <ul className="home-vacancy-grid">
              {vacancies.map((vacancy, index) => (
                <li
                  key={vacancy.id}
                  style={{ "--card-order": index } as CSSProperties}
                >
                  <a
                    className="surface-card home-vacancy-card"
                    href={`${routes.vacancies}?${vacancyQueryParam}=${encodeURIComponent(vacancy.id)}`}
                  >
                    <div className="home-vacancy-head">
                      <span className="home-vacancy-meta">
                        {vacancy.area}
                        {vacancy.shift && ` · ${vacancy.shift}`}
                      </span>
                      <h3>{vacancy.title}</h3>
                      {isMeaningfulVacancyDetail(vacancy.location) && (
                        <span className="home-vacancy-location">
                          <MapPin aria-hidden="true" />
                          <span>{vacancy.location}</span>
                        </span>
                      )}
                    </div>
                    <div className="home-vacancy-footer">
                      <span className="home-vacancy-pay tabular-nums">
                        Sueldo bruto{" "}
                        <strong>{formatVacancyPay(vacancy)}</strong>
                      </span>
                      <span className="home-vacancy-open">
                        Ver detalles
                        <ArrowUpRight aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="surface-panel home-vacancy-status" role="status">
              <p>
                Por ahora no hay vacantes publicadas. Puedes consultar con
                Reclutamiento para conocer próximas aperturas.
              </p>
              <a className="text-link" href={routes.contact}>
                Hablar con Reclutamiento
              </a>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

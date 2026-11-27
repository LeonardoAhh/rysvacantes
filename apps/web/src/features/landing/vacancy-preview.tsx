import { AlertCircle, MapPin } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useVacancyPage } from "@/features/vacancies/use-vacancy-page"
import {
  isMeaningfulVacancyDetail,
  vacancySalaryPeriodLabels,
} from "@/features/vacancies/vacancy-types"
import { routes, vacancyQueryParam, vacanciesListAnchorId } from "@/lib/routes"
import "./vacancy-preview.css"

export function VacancyPreview() {
  const { vacancies, loading, error, reload } = useVacancyPage({
    scope: "public",
    page: 0,
    search: "",
    pageSize: 3,
  })

  return (
    <section
      aria-busy={loading}
      aria-labelledby="home-vacancies-title"
      className="home-vacancies page-container"
    >
      <div className="home-vacancies-heading">
        <h2 id="home-vacancies-title">Vacantes disponibles</h2>
        <a className="public-text-link" href={routes.vacancies}>
          Ver todas las vacantes
        </a>
      </div>

      {loading && vacancies.length === 0 ? (
        <ul
          aria-label="Vacantes disponibles"
          className="home-vacancy-grid"
          role="status"
        >
          {[0, 1, 2].map((index) => (
            <li aria-hidden="true" key={index}>
              <div className="home-vacancy-card home-vacancy-skeleton-card">
                <Skeleton className="home-vacancy-sk-meta" />
                <Skeleton className="home-vacancy-sk-title" />
                <Skeleton className="home-vacancy-sk-location" />
                <div className="home-vacancy-sk-pay">
                  <Skeleton className="home-vacancy-sk-label" />
                  <Skeleton className="home-vacancy-sk-amount" />
                </div>
                <Skeleton className="home-vacancy-sk-link" />
              </div>
            </li>
          ))}
        </ul>
      ) : error ? (
        <div
          className="home-vacancy-status home-vacancy-status-error"
          role="alert"
        >
          <div className="home-vacancy-status-header">
            <AlertCircle aria-hidden="true" />
            <p>
              No pudimos cargar las vacantes en este momento. Intenta de nuevo o
              escribe directo a Reclutamiento.
            </p>
          </div>
          <div className="home-vacancy-status-actions">
            <Button onClick={reload} size="lg" type="button" variant="outline">
              Reintentar
            </Button>
            <a className="public-text-link" href={routes.contact}>
              Ir a Contacto
            </a>
          </div>
        </div>
      ) : vacancies.length ? (
        <ul className="home-vacancy-grid">
          {vacancies.map((vacancy) => (
            <li key={vacancy.id}>
              <a
                className="home-vacancy-card"
                href={`${routes.vacancies}?search=${encodeURIComponent(vacancy.title)}&${vacancyQueryParam}=${encodeURIComponent(vacancy.id)}#${vacanciesListAnchorId}`}
              >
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
                <span className="home-vacancy-pay tabular-nums">
                  Sueldo bruto{" "}
                  <strong>
                    {vacancy.salary.trim() || "Por definir"} ·{" "}
                    {vacancy.salaryPeriod
                      ? vacancySalaryPeriodLabels[vacancy.salaryPeriod]
                      : "Período por definir"}
                  </strong>
                </span>
                <span className="home-vacancy-open">Ver detalle</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="home-vacancy-status" role="status">
          <p>
            Por ahora no hay vacantes publicadas. Puedes consultar con
            Reclutamiento para conocer próximas aperturas.
          </p>
          <a className="public-text-link" href={routes.contact}>
            Hablar con Reclutamiento
          </a>
        </div>
      )}
    </section>
  )
}

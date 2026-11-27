import { AlertCircle, BriefcaseBusiness } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"

export type VacancyCounts = {
  total: number
  published: number
  draft: number
}

const summaryItems = [
  ["total", "Total de vacantes", ""],
  ["published", "Publicadas", "dashboard-summary-icon-active"],
  ["draft", "Borradores", "dashboard-summary-icon-draft"],
] as const

export function DashboardSummary({
  counts,
  error,
  onRetry,
}: {
  counts: VacancyCounts | null
  error: string | null
  onRetry: () => void
}) {
  return (
    <>
      <section aria-label="Resumen de vacantes" className="dashboard-summary">
        {summaryItems.map(([key, label, iconClass]) => (
          <div className="dashboard-summary-card" key={key}>
            <div className="dashboard-summary-label">
              <span className={`dashboard-summary-icon ${iconClass}`}>
                <BriefcaseBusiness aria-hidden="true" />
              </span>
              <p>{label}</p>
            </div>
            {counts ? (
              <strong className="tabular-nums">{counts[key]}</strong>
            ) : (
              <Skeleton className="dashboard-summary-skeleton" />
            )}
          </div>
        ))}
      </section>

      {error && (
        <div className="dashboard-storage-error" role="alert">
          <AlertCircle aria-hidden="true" />
          <span>{error}</span>
          <Button onClick={onRetry} size="lg" type="button" variant="outline">
            Reintentar
          </Button>
        </div>
      )}
    </>
  )
}

import { Skeleton } from "@workspace/ui/components/skeleton"
import "./vacancy-list-skeleton.css"

export function VacancyListSkeleton({
  className,
  count = 4,
  variant = "public",
}: {
  className: string
  count?: number
  variant?: "public" | "dashboard"
}) {
  return (
    <ul
      aria-busy="true"
      aria-label="Vacantes"
      className={className}
      role="status"
    >
      {Array.from({ length: count }, (_, index) =>
        variant === "dashboard" ? (
          <li
            aria-hidden="true"
            className="vacancy-loading-card vacancy-loading-card-dashboard"
            key={index}
          >
            <div className="vacancy-loading-stack">
              <Skeleton className="vacancy-loading-title" />
              <Skeleton className="vacancy-loading-meta" />
              <Skeleton className="vacancy-loading-meta-wide" />
            </div>
            <div className="vacancy-loading-footer">
              <div className="vacancy-loading-badges">
                <Skeleton className="vacancy-loading-badge" />
                <Skeleton className="vacancy-loading-deadline" />
              </div>
              <Skeleton className="vacancy-loading-icon-btn" />
            </div>
          </li>
        ) : (
          <li aria-hidden="true" className="vacancy-loading-card" key={index}>
            <div className="vacancy-loading-header">
              <div className="vacancy-loading-badges">
                <Skeleton className="vacancy-loading-badge" />
                <Skeleton className="vacancy-loading-badge-short" />
              </div>
              <Skeleton className="vacancy-loading-title" />
            </div>
            <div className="vacancy-loading-rows">
              <div className="vacancy-loading-row">
                <Skeleton className="vacancy-loading-key" />
                <Skeleton className="vacancy-loading-value" />
              </div>
              <div className="vacancy-loading-row">
                <Skeleton className="vacancy-loading-key" />
                <Skeleton className="vacancy-loading-value-short" />
              </div>
              <div className="vacancy-loading-row">
                <Skeleton className="vacancy-loading-key" />
                <Skeleton className="vacancy-loading-value" />
              </div>
            </div>
            <div className="vacancy-loading-actions">
              <Skeleton className="vacancy-loading-button" />
              <Skeleton className="vacancy-loading-button" />
            </div>
          </li>
        )
      )}
    </ul>
  )
}

import { Skeleton } from "@workspace/ui/components/skeleton"
import "./public-vacancy-card.css"
import "./vacancy-card.css"

// Placeholders reuse the real cards' layout classes, so a loaded list keeps the same size.
function PublicCardSkeleton() {
  return (
    <li className="public-vacancy-item">
      <div className="surface-card public-vacancy-card">
        <div className="public-vacancy-card-header">
          <div className="public-vacancy-tags">
            <Skeleton className="skeleton-badge w-24" />
            <Skeleton className="skeleton-badge w-16" />
          </div>
          <Skeleton className="skeleton-line skeleton-text-lg w-3/4" />
        </div>
        <div className="public-vacancy-card-content">
          <div className="public-vacancy-details">
            {["w-1/2", "w-1/3", "w-1/4"].map((width) => (
              <div key={width}>
                <Skeleton className="skeleton-line skeleton-text-sm w-20" />
                <Skeleton
                  className={`skeleton-line skeleton-text-base justify-self-end ${width}`}
                />
              </div>
            ))}
          </div>
          <div className="public-vacancy-actions">
            <Skeleton className="skeleton-control" />
            <Skeleton className="skeleton-control" />
          </div>
        </div>
      </div>
    </li>
  )
}

function DashboardCardSkeleton() {
  return (
    <li className="surface-card vacancy-card">
      <div className="vacancy-card-main">
        <div className="vacancy-card-title">
          <Skeleton className="skeleton-line skeleton-text-lg w-3/4" />
        </div>
        <div className="vacancy-card-context">
          <Skeleton className="skeleton-line w-1/3" />
        </div>
        <div className="vacancy-card-meta">
          <Skeleton className="skeleton-line w-2/3" />
        </div>
      </div>
      <div className="vacancy-card-status">
        <Skeleton className="skeleton-badge w-24" />
      </div>
      <div className="vacancy-card-actions">
        <Skeleton className="skeleton-control size-12" />
      </div>
    </li>
  )
}

export function VacancyListSkeleton({
  className,
  count = 6,
  variant = "public",
}: {
  className: string
  count?: number
  variant?: "public" | "dashboard"
}) {
  const Card =
    variant === "dashboard" ? DashboardCardSkeleton : PublicCardSkeleton
  return (
    <div role="status">
      <span className="sr-only">Cargando vacantes</span>
      <ul aria-hidden="true" className={className}>
        {Array.from({ length: count }, (_, index) => (
          <Card key={index} />
        ))}
      </ul>
    </div>
  )
}

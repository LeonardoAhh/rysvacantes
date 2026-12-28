import { Skeleton } from "@workspace/ui/components/skeleton"

// Placeholders reuse the sheet's own layout classes, so header, tab bar and first section keep their place.
export function PublicVacancySheetMetaSkeleton() {
  return (
    <div aria-hidden="true" className="public-vacancy-sheet-meta">
      <Skeleton className="skeleton-line w-28" />
      <Skeleton className="skeleton-line w-1/3" />
    </div>
  )
}

export function PublicVacancySheetSkeleton() {
  return (
    <div className="public-vacancy-sheet-tabs" role="status">
      <span className="sr-only">Cargando detalles de la vacante</span>
      <div aria-hidden="true" className="public-vacancy-sheet-tabbar">
        <Skeleton className="public-vacancy-sheet-sk-tabs" />
      </div>
      <div aria-hidden="true" className="public-vacancy-sheet-body">
        <div className="public-vacancy-section">
          <div className="public-vacancy-description-text">
            {/* Descriptions run several lines; six keeps the sheet close to its loaded height. */}
            {["w-full", "w-full", "w-full", "w-full", "w-full", "w-2/3"].map(
              (width, index) => (
                <Skeleton
                  className={`skeleton-line block ${width}`}
                  key={index}
                />
              )
            )}
          </div>
          <div className="public-vacancy-details">
            {["w-1/2", "w-1/3", "w-2/5"].map((width) => (
              <div key={width}>
                <Skeleton className="skeleton-line skeleton-text-sm w-20" />
                <Skeleton
                  className={`skeleton-line skeleton-text-base justify-self-end ${width}`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function PublicVacancySheetFooterSkeleton() {
  return (
    <footer aria-hidden="true" className="public-vacancy-sheet-footer">
      <Skeleton className="skeleton-control" />
      <Skeleton className="skeleton-control" />
    </footer>
  )
}

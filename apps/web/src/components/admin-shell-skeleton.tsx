import { Skeleton } from "@workspace/ui/components/skeleton"
import "./admin-sidebar.css"

/**
 * Admin shell while the route or the access check loads. It reuses the sidebar's own layout classes
 * (admin-sidebar.css), so the real panel replaces it without moving the frame.
 */
export function AdminShellSkeleton() {
  return (
    <div aria-label="Panel de administración" aria-busy="true" role="status">
      <div aria-hidden="true" className="admin-layout">
        <div className="admin-mobile-header">
          <span className="admin-sidebar-brand">ViñoPlastic</span>
          <Skeleton className="skeleton-control w-24" />
        </div>
        <div className="admin-sidebar">
          <span className="admin-sidebar-brand">ViñoPlastic</span>
          <div className="admin-sidebar-nav">
            {[3, 1].map((links) => (
              <div className="admin-sidebar-group" key={links}>
                <div className="admin-sidebar-group-title">
                  <Skeleton className="skeleton-line w-16" />
                </div>
                {Array.from({ length: links }, (_, index) => (
                  <Skeleton className="skeleton-control" key={index} />
                ))}
              </div>
            ))}
          </div>
          <div className="admin-sidebar-footer">
            <Skeleton className="skeleton-control" />
          </div>
        </div>
        <div className="admin-content admin-shell-skeleton-content">
          <Skeleton className="skeleton-line skeleton-text-xl w-1/2" />
          <Skeleton className="skeleton-line skeleton-text-base w-3/4" />
          <Skeleton className="admin-shell-skeleton-panel" />
        </div>
      </div>
    </div>
  )
}

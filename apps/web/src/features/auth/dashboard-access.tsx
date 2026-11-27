import { useEffect, useState, type ReactNode } from "react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { PageBackground } from "@workspace/ui/components/page-background"
import { SiteHeader } from "@/components/site-header"
import { useNavigate } from "@/lib/navigation-context"
import { normalizePath } from "@/lib/route-loader"
import { authReturnQueryParam, routes } from "@/lib/routes"
import { isVacancyEditor } from "@/features/vacancies/vacancy-repository"
import { AdminDataCacheProvider } from "./admin-data-cache"
import { SignOutButton } from "./sign-out-button"
import { useAuthUser } from "./use-auth-user"
import "./dashboard-access.css"

export function DashboardAccess({ children }: { children: ReactNode }) {
  const auth = useAuthUser()
  const navigate = useNavigate()
  const [editor, setEditor] = useState<{
    userId: string
    status: "allowed" | "denied" | "error"
  } | null>(null)

  useEffect(() => {
    if (auth.status === "anonymous") {
      const destination =
        normalizePath(window.location.pathname) === routes.analytics
          ? `${routes.auth}?${authReturnQueryParam}=${encodeURIComponent(routes.analytics)}`
          : routes.auth
      navigate(destination, { replace: true })
    }
  }, [auth.status, navigate])

  useEffect(() => {
    if (auth.status !== "authenticated") return
    let active = true
    void isVacancyEditor()
      .then((allowed) => {
        if (active) {
          setEditor({
            userId: auth.user.id,
            status: allowed ? "allowed" : "denied",
          })
        }
      })
      .catch(() => {
        if (active) setEditor({ userId: auth.user.id, status: "error" })
      })
    return () => {
      active = false
    }
  }, [auth.status, auth.user?.id])

  if (
    auth.status === "authenticated" &&
    editor?.userId === auth.user.id &&
    editor.status === "allowed"
  ) {
    return (
      <AdminDataCacheProvider key={auth.user.id}>
        {children}
      </AdminDataCacheProvider>
    )
  }

  if (
    auth.status === "unavailable" ||
    auth.status === "error" ||
    (auth.status === "authenticated" &&
      editor?.userId === auth.user.id &&
      editor.status !== "allowed")
  ) {
    const denied =
      auth.status === "authenticated" && editor?.status === "denied"
    return (
      <div className="dashboard-access-page">
        <PageBackground />
        <SiteHeader
          action={
            denied
              ? undefined
              : { href: routes.home, label: "Ir al inicio", variant: "link" }
          }
          actionSlot={denied ? <SignOutButton /> : undefined}
        />
        <main className="dashboard-access-message page-container">
          <h1>
            {denied
              ? "Sin permiso para gestionar vacantes"
              : "Acceso no disponible"}
          </h1>
          <p>
            {denied
              ? "Tu cuenta no tiene acceso al panel. Solicita permiso al administrador."
              : auth.status === "unavailable"
                ? "La conexión de acceso aún no está configurada. Contacta al administrador."
                : "No pudimos verificar tu acceso. Revisa tu conexión e inténtalo de nuevo."}
          </p>
          <div className="dashboard-access-actions">
            {!denied && (
              <Button
                onClick={() => window.location.reload()}
                size="lg"
                type="button"
                variant="outline"
              >
                Reintentar
              </Button>
            )}
            <a className="dashboard-access-home-link" href={routes.home}>
              Volver al inicio
            </a>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div
      aria-busy="true"
      aria-label="Panel de administración"
      className="dashboard-access-page"
      role="status"
    >
      <PageBackground />
      <div aria-hidden="true" className="dashboard-access-shell">
        <div className="dashboard-access-mobile-bar">
          <Skeleton className="dashboard-access-brand" />
          <Skeleton className="dashboard-access-menu-btn" />
        </div>
        <aside className="dashboard-access-sidebar">
          <Skeleton className="dashboard-access-brand" />
          <div className="dashboard-access-nav">
            <Skeleton className="dashboard-access-nav-item" />
            <Skeleton className="dashboard-access-nav-item" />
            <Skeleton className="dashboard-access-nav-item" />
          </div>
        </aside>
        <div className="dashboard-access-content">
          <div className="dashboard-access-intro">
            <Skeleton className="dashboard-access-title" />
            <Skeleton className="dashboard-access-line" />
          </div>
          <div className="dashboard-access-cards">
            <Skeleton className="dashboard-access-card" />
            <Skeleton className="dashboard-access-card" />
            <Skeleton className="dashboard-access-card" />
          </div>
          <Skeleton className="dashboard-access-panel" />
        </div>
      </div>
    </div>
  )
}

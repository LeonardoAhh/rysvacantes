import { useEffect, useState, type ReactNode } from "react"
import { Button } from "@workspace/ui/components/button"
import { AdminShellSkeleton } from "@/components/admin-shell-skeleton"
import { SiteHeader } from "@/components/site-header"
import { useNavigate } from "@/lib/navigation-context"
import { normalizePath } from "@/lib/route-loader"
import { authReturnQueryParam, routes } from "@/lib/routes"
import { isVacancyEditor } from "@/features/vacancies/vacancy-repository"
import { AdminDataCacheProvider } from "./admin-data-cache"
import { SignOutButton } from "./sign-out-button"
import { useAuthUser } from "./use-auth-user"
import "./dashboard-access.css"

type EditorCheck = {
  userId: string
  status: "allowed" | "denied" | "error"
}

// Each admin route remounts this gate; remembering the answer avoids a full
// skeleton on every move. RLS still enforces the permission on each request.
let verifiedEditor: EditorCheck | null = null

export function DashboardAccess({ children }: { children: ReactNode }) {
  const auth = useAuthUser()
  const navigate = useNavigate()
  const [editor, setEditor] = useState<EditorCheck | null>(verifiedEditor)

  useEffect(() => {
    if (auth.status === "anonymous") {
      const current = normalizePath(window.location.pathname)
      const destination =
        current === routes.dashboard
          ? routes.auth
          : `${routes.auth}?${authReturnQueryParam}=${encodeURIComponent(current)}`
      navigate(destination, { replace: true })
    }
  }, [auth.status, navigate])

  useEffect(() => {
    if (auth.status !== "authenticated") return
    if (verifiedEditor?.userId === auth.user.id) return
    let active = true
    void isVacancyEditor()
      .then((allowed) => {
        verifiedEditor = {
          userId: auth.user.id,
          status: allowed ? "allowed" : "denied",
        }
        if (active) setEditor(verifiedEditor)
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
      <AdminDataCacheProvider userId={auth.user.id}>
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
            <a className="text-link" href={routes.home}>
              Volver al inicio
            </a>
          </div>
        </main>
      </div>
    )
  }

  return <AdminShellSkeleton />
}

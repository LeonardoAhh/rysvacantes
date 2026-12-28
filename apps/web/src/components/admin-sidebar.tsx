import { useId, useState } from "react"
import {
  BarChart3,
  BriefcaseBusiness,
  CalendarCheck,
  Settings,
  Globe,
  Menu,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"
import { SignOutButton } from "@/features/auth/sign-out-button"
import { routes } from "@/lib/routes"
import "./admin-sidebar.css"

const adminLinks = [
  {
    href: routes.dashboard,
    label: "Vacantes",
    icon: BriefcaseBusiness,
  },
  {
    href: routes.appointments,
    label: "Citas",
    icon: CalendarCheck,
  },
  {
    href: routes.analytics,
    label: "Visitas",
    icon: BarChart3,
  },
  {
    href: routes.settings,
    label: "Configuración",
    icon: Settings,
  },
] as const

type AdminPath = (typeof adminLinks)[number]["href"]

function AdminNavigation({
  activePath,
  id,
  onNavigate,
}: {
  activePath: AdminPath
  id?: string
  onNavigate?: () => void
}) {
  const navId = useId()
  const panelTitleId = `${navId}-panel`
  const siteTitleId = `${navId}-site`

  return (
    <nav
      aria-label="Navegación de administración"
      className="admin-sidebar-nav scroll-hint"
      id={id}
    >
      <section aria-labelledby={panelTitleId} className="admin-sidebar-group">
        <p className="admin-sidebar-group-title" id={panelTitleId}>
          Panel
        </p>
        {adminLinks.map(({ href, label, icon: Icon }) => (
          <a
            aria-current={activePath === href ? "page" : undefined}
            className="admin-sidebar-link"
            href={href}
            key={href}
            onClick={onNavigate}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </section>

      <section aria-labelledby={siteTitleId} className="admin-sidebar-group">
        <p className="admin-sidebar-group-title" id={siteTitleId}>
          Sitio público
        </p>
        <a
          className="admin-sidebar-link"
          href={routes.vacancies}
          onClick={onNavigate}
        >
          <Globe aria-hidden="true" />
          <span>Ver vacantes</span>
        </a>
      </section>
    </nav>
  )
}

function AdminBrand({ className }: { className: string }) {
  return (
    <a
      aria-label="ViñoPlastic, panel de administración"
      className={className}
      href={routes.dashboard}
    >
      <span>ViñoPlastic</span>
    </a>
  )
}

export function AdminSidebar({ activePath }: { activePath: AdminPath }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <header className="admin-mobile-header">
        <AdminBrand className="admin-sidebar-brand" />
        <Sheet onOpenChange={setMenuOpen} open={menuOpen}>
          <SheetTrigger
            render={
              <Button
                aria-expanded={menuOpen}
                className="admin-menu-toggle"
                type="button"
                variant="outline"
              />
            }
          >
            <Menu aria-hidden="true" />
            <span>Menú</span>
          </SheetTrigger>
          <SheetContent className="admin-mobile-sheet" side="right">
            <SheetHeader className="admin-mobile-sheet-header">
              <SheetTitle>Panel de administración</SheetTitle>
            </SheetHeader>
            <div className="admin-mobile-sheet-body scroll-hint">
              <AdminNavigation
                activePath={activePath}
                onNavigate={() => setMenuOpen(false)}
              />
            </div>
            <div className="admin-sidebar-footer admin-mobile-sheet-footer">
              <SignOutButton />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <aside aria-label="Panel de administración" className="admin-sidebar">
        <AdminBrand className="admin-sidebar-brand" />
        <AdminNavigation activePath={activePath} />
        <div className="admin-sidebar-footer">
          <SignOutButton />
        </div>
      </aside>
    </>
  )
}

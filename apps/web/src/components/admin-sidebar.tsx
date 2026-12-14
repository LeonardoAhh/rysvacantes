import { useId, useRef, useState } from "react"
import {
  BarChart3,
  BriefcaseBusiness,
  Globe,
  Menu,
  X,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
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
    href: routes.analytics,
    label: "Visitas",
    icon: BarChart3,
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
      className="admin-sidebar-nav"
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
  const reducedMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const ToggleIcon = menuOpen ? X : Menu

  return (
    <>
      <header
        className="admin-mobile-header"
        onKeyDown={(event) => {
          if (event.key === "Escape" && menuOpen) {
            setMenuOpen(false)
            menuToggleRef.current?.focus()
          }
        }}
      >
        <AdminBrand className="admin-sidebar-brand" />
        <button
          aria-controls="admin-mobile-navigation"
          aria-expanded={menuOpen}
          className="admin-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          ref={menuToggleRef}
          type="button"
        >
          <ToggleIcon aria-hidden="true" />
          <span>{menuOpen ? "Cerrar" : "Menú"}</span>
        </button>
        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="admin-mobile-navigation"
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, y: -motionDistance.sm }
              }
              id="admin-mobile-navigation"
              initial={
                reducedMotion ? false : { opacity: 0, y: -motionDistance.sm }
              }
              transition={
                reducedMotion
                  ? instantTransition
                  : {
                      duration: motionDuration.fast,
                      ease: motionEase.emphasized,
                    }
              }
            >
              <AdminNavigation
                activePath={activePath}
                onNavigate={() => setMenuOpen(false)}
              />
              <div className="admin-sidebar-footer">
                <SignOutButton />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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

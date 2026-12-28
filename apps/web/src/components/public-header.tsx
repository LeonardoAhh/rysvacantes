import { BriefcaseBusiness, BusFront, Home, Phone } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { routes } from "@/lib/routes"

export type PublicPageKey =
  "home" | "about" | "contact" | "transport" | "vacancies" | "interview"

type PublicHeaderProps = {
  currentPage?: PublicPageKey
}

const desktopLinks: readonly {
  page: PublicPageKey
  href: string
  label: string
}[] = [
  { page: "vacancies", href: routes.vacancies, label: "Vacantes" },
  { page: "about", href: routes.about, label: "Empresa" },
  { page: "transport", href: routes.transport, label: "Transporte" },
  { page: "contact", href: routes.contact, label: "Contacto" },
  { page: "interview", href: routes.interview, label: "Agendar entrevista" },
]

const mobileBottomLinks = [
  { page: "home", href: routes.home, label: "Inicio", icon: Home },
  {
    page: "vacancies",
    href: routes.vacancies,
    label: "Vacantes",
    icon: BriefcaseBusiness,
  },
  {
    page: "transport",
    href: routes.transport,
    label: "Transporte",
    icon: BusFront,
  },
  { page: "contact", href: routes.contact, label: "Contacto", icon: Phone },
] as const

export function PublicHeader({ currentPage }: PublicHeaderProps) {
  return (
    <>
      <SiteHeader
        homeIsCurrent={currentPage === "home"}
        actionSlot={
          <div className="public-header-actions">
            <nav
              aria-label="Navegación principal"
              className="public-desktop-nav"
            >
              {desktopLinks.map((link) => (
                <a
                  aria-current={link.page === currentPage ? "page" : undefined}
                  href={link.href}
                  key={link.page}
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <a
              aria-current={currentPage === "about" ? "page" : undefined}
              className="public-mobile-about-link"
              href={routes.about}
            >
              Empresa
            </a>
          </div>
        }
      />
      <nav aria-label="Navegación móvil" className="public-mobile-bottom-nav">
        {mobileBottomLinks.map(({ page, href, label, icon: Icon }) => (
          <a
            aria-current={page === currentPage ? "page" : undefined}
            className="public-mobile-bottom-link"
            href={href}
            key={page}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </>
  )
}

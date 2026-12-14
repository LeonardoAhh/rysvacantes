import { useState } from "react"
import { Menu } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { SiteHeader } from "@/components/site-header"
import { routes } from "@/lib/routes"

export type PublicPageKey = "home" | "about" | "contact" | "transport" | "vacancies"

type PublicHeaderProps = {
  currentPage?: PublicPageKey
}

const links: readonly { page: PublicPageKey; href: string; label: string }[] = [
  { page: "home", href: routes.home, label: "Inicio" },
  { page: "vacancies", href: routes.vacancies, label: "Vacantes" },
  { page: "about", href: routes.about, label: "Empresa" },
  { page: "transport", href: routes.transport, label: "Transporte" },
  { page: "contact", href: routes.contact, label: "Contacto" },
]

export function PublicHeader({ currentPage }: PublicHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <SiteHeader
      homeIsCurrent={currentPage === "home"}
      actionSlot={
        <div className="public-header-actions">
          <nav aria-label="Navegación principal" className="public-desktop-nav">
            {links
              .filter((link) => link.page !== "home")
              .map((link) => (
                <a
                  aria-current={link.page === currentPage ? "page" : undefined}
                  href={link.href}
                  key={link.page}
                >
                  {link.label}
                </a>
              ))}
          </nav>
          <div className="public-mobile-nav">
            <Popover onOpenChange={setMenuOpen} open={menuOpen}>
              <PopoverTrigger
                render={
                  <Button
                    aria-expanded={menuOpen}
                    aria-label="Menú de navegación"
                    className="public-mobile-menu-trigger"
                    variant="ghost"
                  />
                }
              >
                <Menu aria-hidden="true" />
                <span>Menú</span>
              </PopoverTrigger>
              <PopoverContent align="end" className="public-navigation-menu">
                <PopoverTitle className="sr-only">
                  Navegación principal
                </PopoverTitle>
                <nav aria-label="Navegación principal">
                  {links.map((link) => (
                    <a
                      aria-current={
                        link.page === currentPage ? "page" : undefined
                      }
                      href={link.href}
                      key={link.page}
                      onClick={() => setMenuOpen(false)}
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      }
    />
  )
}

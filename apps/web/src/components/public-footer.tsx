import { companyLocation, companyMapUrl } from "@/lib/company-location"
import {
  getWhatsAppUrl,
  recruitmentEmail,
  recruitmentPhones,
} from "@/lib/recruitment-contact"
import { routes } from "@/lib/routes"
import "./public-footer.css"

const footerLinks = [
  { href: routes.vacancies, label: "Vacantes" },
  { href: routes.transport, label: "Transporte" },
  { href: routes.about, label: "Empresa" },
  { href: routes.contact, label: "Contacto" },
] as const

type PublicFooterProps = {
  hideContact?: boolean
}

export function PublicFooter({ hideContact = false }: PublicFooterProps) {
  return (
    <footer className="public-footer">
      <div className="public-footer-inner page-container">
        <div className="public-footer-identity">
          <a className="public-footer-brand" href={routes.home}>
            <span>ViñoPlastic</span>
          </a>
          <p className="public-footer-address">
            {companyLocation.street}, {companyLocation.industrialPark},{" "}
            {companyLocation.locality}, C. P. {companyLocation.postalCode},{" "}
            {companyLocation.state}.
          </p>
          {!hideContact && (
            <a
              aria-label="Ver ubicación en Google Maps (se abre en otra ventana)"
              className="public-footer-link public-footer-action-link"
              href={companyMapUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Ver en Google Maps
            </a>
          )}
        </div>

        <div className="public-footer-right">
          <nav aria-label="Secciones del sitio" className="public-footer-nav">
            {footerLinks.map((link) => (
              <a
                className="public-footer-link public-footer-action-link"
                href={link.href}
                key={link.href}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {!hideContact && (
            <div className="public-footer-contact">
              <a
                className="public-footer-link public-footer-action-link"
                href={`mailto:${recruitmentEmail}`}
              >
                {recruitmentEmail}
              </a>
              <div className="public-footer-phones">
                {recruitmentPhones.map(({ label, number, whatsapp }) => (
                  <a
                    aria-label={`Escribir por WhatsApp a ${label}, ${number} (se abre en otra ventana)`}
                    className="public-footer-link public-footer-action-link tabular-nums"
                    href={getWhatsAppUrl(whatsapp)}
                    key={whatsapp}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    WhatsApp {number}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}

import { buttonVariants } from "@workspace/ui/components/button"
import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import { ContactProfileCard } from "@/components/profile/contact-profile-card"
import "@/components/public-page-shell.css"
import { companyAddress, companyMapUrl } from "@/lib/company-location"
import { useSiteSettings } from "@/features/settings/site-settings-store"
import { routes } from "@/lib/routes"
import "./contact.css"

export function ContactPage() {
  const { contact } = useSiteSettings()
  return (
    <div className="site-page contact-page">
      <a className="skip-link" href="#contact-content">
        Saltar al contenido
      </a>
      <PublicHeader currentPage="contact" />

      <main className="contact-main" id="contact-content" tabIndex={-1}>
        <section
          aria-labelledby="contact-title"
          className="contact-layout page-container"
        >
          <div className="contact-intro">
            <h1 id="contact-title">Contacto</h1>
            <p className="contact-description">
              Comunícate con Reclutamiento por WhatsApp o correo para resolver
              dudas sobre vacantes, horarios o rutas de transporte.
            </p>
            <div className="public-action-row">
              <a
                className={buttonVariants({ variant: "default" })}
                href={routes.vacancies}
              >
                Ver vacantes
              </a>
              <a
                className={buttonVariants({ variant: "brandOutline" })}
                href={routes.transport}
              >
                Transporte para personal contratado
              </a>
            </div>
          </div>

          <ContactProfileCard
            email={contact.email}
            location={companyAddress}
            locationHref={companyMapUrl}
            name="Departamento de Reclutamiento"
            phones={contact.phones}
            title="Atención directa para personas candidatas"
          />
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}

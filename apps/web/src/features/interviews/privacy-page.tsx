import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import "@/components/public-page-shell.css"
import { companyAddress } from "@/lib/company-location"
import { useSiteSettings } from "@/features/settings/site-settings-store"
import { routes } from "@/lib/routes"
import "./interview.css"

const updatedOn = "28 de diciembre de 2026"

export function PrivacyPage() {
  const { contact } = useSiteSettings()
  return (
    <div className="site-page">
      <a className="skip-link" href="#privacy-content">
        Saltar al contenido
      </a>
      <PublicHeader />
      <main className="interview-main" id="privacy-content" tabIndex={-1}>
        <article className="privacy-notice page-container">
          <h1>Aviso de privacidad</h1>
          <p>
            ViñoPlastic, con domicilio en {companyAddress.replace(/\n/g, ", ")},
            es responsable del uso y protección de los datos personales que nos
            compartes al agendar una entrevista, conforme a la Ley Federal de
            Protección de Datos Personales en Posesión de los Particulares.
          </p>

          <h2>Datos que pedimos</h2>
          <p>
            Tu nombre completo, tu teléfono, la vacante que te interesa y el día
            y la hora de tu entrevista. No pedimos datos sensibles.
          </p>

          <h2>Para qué los usamos</h2>
          <ul>
            <li>Agendar tu entrevista y generar tu pase de entrada.</li>
            <li>
              Contactarte por teléfono o WhatsApp sobre tu cita y tu proceso de
              selección.
            </li>
            <li>Permitir tu acceso a la planta el día de tu entrevista.</li>
          </ul>
          <p>
            No usamos tus datos para publicidad ni para fines distintos a tu
            proceso de selección.
          </p>

          <h2>Con quién los compartimos</h2>
          <p>
            Solo con el personal de Reclutamiento y de vigilancia de ViñoPlastic
            que atiende tu entrevista. No los vendemos ni los transferimos a
            terceros, salvo cuando una autoridad lo requiera conforme a la ley.
          </p>

          <h2>En tu dispositivo</h2>
          <p>
            Tu pase se guarda en el navegador de tu teléfono hasta el día de tu
            cita para que no lo pierdas si cierras la página.
          </p>

          <h2>Tus derechos</h2>
          <p>
            Puedes acceder a tus datos, corregirlos, cancelarlos u oponerte a su
            uso, y también retirar tu consentimiento. Escríbenos a{" "}
            <a className="text-link" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>{" "}
            con tu nombre, tu teléfono y lo que necesitas. Te responderemos en
            los plazos que marca la ley.
          </p>

          <h2>Cambios a este aviso</h2>
          <p>
            Publicaremos cualquier cambio en esta página. Última actualización:{" "}
            {updatedOn}.
          </p>

          <p>
            <a className="text-link" href={routes.interview}>
              Volver a agendar entrevista
            </a>
          </p>
        </article>
      </main>
      <PublicFooter />
    </div>
  )
}

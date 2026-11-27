import { BrandMark } from "./brand-mark"
import { companyLocation, companyMapUrl } from "@/lib/company-location"
import { recruitmentEmail, recruitmentPhones } from "@/lib/recruitment-contact"
import { routes } from "@/lib/routes"
import "./public-footer.css"

export function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer-inner page-container">
        <div className="public-footer-identity">
          <a className="public-footer-brand" href={routes.home}>
            <BrandMark className="public-footer-mark" />
            <span>ViñoPlastic</span>
          </a>
          <p className="public-footer-address">
            {companyLocation.street}, {companyLocation.industrialPark},{" "}
            {companyLocation.locality}, C. P. {companyLocation.postalCode},{" "}
            {companyLocation.state}.{" "}
            <a
              className="public-footer-link"
              href={companyMapUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Ver en Google Maps
            </a>
          </p>
        </div>

        <div className="public-footer-contact">
          <p className="public-footer-contact-title">Reclutamiento</p>
          <a
            className="public-footer-link public-footer-contact-link"
            href={`mailto:${recruitmentEmail}`}
          >
            {recruitmentEmail}
          </a>
          <div className="public-footer-phones">
            {recruitmentPhones.map(({ number, whatsapp }) => (
              <a
                aria-label={`Escribir por WhatsApp al ${number}`}
                className="public-footer-link public-footer-contact-link tabular-nums"
                href={`https://wa.me/${whatsapp}`}
                key={whatsapp}
                rel="noopener noreferrer"
                target="_blank"
              >
                WhatsApp {number}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

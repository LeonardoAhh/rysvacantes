import { MapPin } from "lucide-react"
import {
  companyAddress,
  companyMapEmbedUrl,
  companyMapUrl,
} from "@/lib/company-location"
import "./about-location.css"

export function AboutLocation() {
  return (
    <section
      aria-labelledby="about-location-title"
      className="about-location page-container"
      id="location"
    >
      <div className="about-location-heading">
        <h2 id="about-location-title" tabIndex={-1}>
          Ubicación en Querétaro
        </h2>
        <p className="about-location-copy">
          <MapPin aria-hidden="true" />
          <span className="about-location-address">{companyAddress}</span>
        </p>
      </div>

      <div className="about-location-frame">
        <iframe
          className="about-location-map"
          height={420}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          src={companyMapEmbedUrl}
          title="Mapa de ViñoPlastic en el Parque Industrial Querétaro"
          width={960}
        />
        <div className="about-location-frame-footer">
          <span>Parque Industrial Querétaro</span>
          <a
            className="public-text-link"
            href={companyMapUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Abrir en Google Maps
          </a>
        </div>
      </div>
    </section>
  )
}

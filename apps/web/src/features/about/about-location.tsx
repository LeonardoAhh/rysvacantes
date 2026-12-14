import { useEffect, useState } from "react"
import { MapPin } from "lucide-react"
import { buttonVariants } from "@workspace/ui/components/button"
import { MotionReveal } from "@/components/motion-reveal"
import {
  companyAddress,
  companyLocation,
  companyMapEmbedUrl,
  companyMapUrl,
} from "@/lib/company-location"
import { motionStagger } from "@/lib/motion"
import "./about-location.css"

const tabletMapMediaQuery = "(min-width: 52.5rem)"

export function AboutLocation() {
  const [showEmbeddedMap, setShowEmbeddedMap] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(tabletMapMediaQuery).matches
      : false
  )

  useEffect(() => {
    const media = window.matchMedia(tabletMapMediaQuery)
    const onChange = (event: MediaQueryListEvent) =>
      setShowEmbeddedMap(event.matches)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  return (
    <section
      aria-labelledby="about-location-title"
      className="about-location page-container"
      id="location"
    >
      <MotionReveal className="about-location-heading">
        <h2 id="about-location-title" tabIndex={-1}>
          Ubicación en {companyLocation.state}
        </h2>
        <p className="about-location-copy">
          <MapPin aria-hidden="true" />
          <span className="about-location-address">{companyAddress}</span>
        </p>
      </MotionReveal>

      <MotionReveal className="about-location-frame" delay={motionStagger}>
        {showEmbeddedMap ? (
          <>
            <iframe
              className="about-location-map"
              height={420}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              src={companyMapEmbedUrl}
              title={`Mapa de ViñoPlastic en ${companyLocation.industrialPark}`}
              width={960}
            />
            <div className="about-location-frame-footer">
              <span>{companyLocation.industrialPark}</span>
              <a
                aria-label="Abrir ubicación en Google Maps (se abre en otra ventana)"
                className="public-text-link"
                href={companyMapUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Abrir en Google Maps
              </a>
            </div>
          </>
        ) : (
          <div className="about-location-mobile-card">
            <p className="about-location-mobile-park">
              {companyLocation.industrialPark}
            </p>
            <p className="about-location-mobile-address">{companyAddress}</p>
            <a
              aria-label="Abrir ubicación en Google Maps (se abre en otra ventana)"
              className={buttonVariants({ variant: "brandOutline" })}
              href={companyMapUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Abrir en Google Maps
            </a>
          </div>
        )}
      </MotionReveal>
    </section>
  )
}

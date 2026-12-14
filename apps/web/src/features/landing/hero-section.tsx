import { ArrowUpRight, BusFront, MapPin, Phone } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { buttonVariants } from "@workspace/ui/components/button"
import {
  transportRoutes,
  transportShifts,
} from "@/features/transport/transport-routes"
import { companyLocation } from "@/lib/company-location"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
  motionStagger,
} from "@/lib/motion"
import { recruitmentPhones } from "@/lib/recruitment-contact"
import { routes } from "@/lib/routes"
import "./hero-section.css"

const routeCount = transportRoutes.length
const shiftCount = transportShifts.length
const phoneCount = recruitmentPhones.length

const plantLinks = [
  {
    href: routes.about,
    icon: MapPin,
    title: "Ubicación y empresa",
    detail: `${companyLocation.street}, ${companyLocation.industrialPark}.`,
  },
  {
    href: routes.transport,
    icon: BusFront,
    title: "Rutas de transporte",
    detail: `${routeCount} rutas activas con horarios para ${shiftCount} turnos.`,
  },
  {
    href: routes.contact,
    icon: Phone,
    title: "Atención directa",
    detail: `${phoneCount} líneas activas por WhatsApp.`,
  },
] as const

export function HeroSection() {
  const reducedMotion = useReducedMotion()

  return (
    <section
      aria-labelledby="hero-title"
      className="hero-section page-container"
    >
      <div className="hero-copy">
        <h1 id="hero-title">
          Trabaja en <span className="hero-brand">ViñoPlastic</span>
        </h1>
        <p className="hero-description">
          Consulta las vacantes disponibles en {companyLocation.state} con
          sueldo, horario, turno y requisitos antes de comunicarte con
          Reclutamiento.
        </p>
        <div className="public-action-row">
          <a className={buttonVariants({ variant: "default" })} href={routes.vacancies}>
            Ver vacantes
          </a>
          <a
            className={buttonVariants({ variant: "brandOutline" })}
            href={routes.transport}
          >
            Ver rutas de transporte
          </a>
        </div>
      </div>

      <motion.aside
        animate={{ opacity: 1, y: 0 }}
        aria-labelledby="hero-plant-title"
        className="hero-plant-card"
        initial={reducedMotion ? false : { opacity: 0, y: motionDistance.md }}
        transition={
          reducedMotion
            ? instantTransition
            : { duration: motionDuration.base, ease: motionEase.emphasized }
        }
      >
        <div className="hero-plant-banner">
          <div className="hero-plant-heading">
            <h2 className="hero-plant-title" id="hero-plant-title">
              Planta {companyLocation.state}
            </h2>
            <p className="hero-plant-place">
              {companyLocation.industrialPark} · {companyLocation.locality}
            </p>
          </div>

          <dl className="hero-plant-metrics">
            <div className="hero-plant-metric">
              <dt>Transporte de personal</dt>
              <dd className="tabular-nums">
                {routeCount} rutas · {shiftCount} turnos
              </dd>
            </div>
            <div className="hero-plant-metric">
              <dt>WhatsApp</dt>
              <dd className="tabular-nums">{phoneCount} líneas</dd>
            </div>
          </dl>
        </div>

        <ul className="hero-plant-list">
          {plantLinks.map(({ href, icon: Icon, title, detail }, index) => (
            <motion.li
              animate={{ opacity: 1, y: 0 }}
              className="hero-plant-item"
              initial={
                reducedMotion ? false : { opacity: 0, y: motionDistance.sm }
              }
              key={href}
              transition={
                reducedMotion
                  ? instantTransition
                  : {
                      delay: motionStagger * (index + 1),
                      duration: motionDuration.fast,
                      ease: motionEase.emphasized,
                    }
              }
            >
              <a className="hero-plant-link" href={href}>
                <Icon aria-hidden="true" className="hero-plant-icon" />
                <span className="hero-plant-link-copy">
                  <span className="hero-plant-link-title">{title}</span>
                  <span className="hero-plant-link-detail tabular-nums">
                    {detail}
                  </span>
                </span>
                <ArrowUpRight aria-hidden="true" className="hero-plant-arrow" />
              </a>
            </motion.li>
          ))}
        </ul>
      </motion.aside>
    </section>
  )
}

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { WhatsAppLink } from "@/components/whatsapp-link"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
import { useSiteSettings } from "@/features/settings/site-settings-store"
import { splitByNormalizedQuery } from "@/lib/text"
import { cn } from "@/lib/utils"
import {
  transportShifts,
  transportShiftShortLabels,
  type TransportRoute,
  type TransportStop,
} from "./transport-routes"
import "./transport-route-card.css"

type VisibleStop = {
  stop: TransportStop
  index: number
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const parts = splitByNormalizedQuery(text, query)
  return (
    <>
      {parts.map((part, index) =>
        part.match ? (
          <mark className="transport-match" key={index}>
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        )
      )}
    </>
  )
}

function isPlantDestination(stop: TransportStop) {
  return stop.area === "ViñoPlastic" && stop.reference === "Planta"
}

function StopItem({
  stop,
  index,
  shift,
  searchQuery,
}: {
  stop: TransportStop
  index: number
  shift: number | null
  searchQuery: string
}) {
  const isDestination = isPlantDestination(stop)

  return (
    <li
      className={cn(
        "transport-stop",
        shift !== null && "transport-stop-single-shift",
        isDestination && "transport-stop-destination"
      )}
    >
      <span aria-hidden="true" className="transport-stop-number tabular-nums">
        {index + 1}
      </span>
      <div className="transport-stop-info">
        <span className="transport-stop-title-row">
          <strong>
            <HighlightedText query={searchQuery} text={stop.area} />
          </strong>
          {isDestination && (
            <Badge className="transport-destination-badge" variant="secondary">
              Destino
            </Badge>
          )}
        </span>
        <span className="transport-stop-ref">
          <HighlightedText query={searchQuery} text={stop.reference} />
        </span>
      </div>
      <div
        className={cn(
          "transport-stop-times tabular-nums",
          shift !== null && "transport-stop-times-single"
        )}
      >
        {stop.times.map((time, timeIndex) =>
          shift === null || shift === timeIndex ? (
            <div className="transport-stop-time" key={timeIndex}>
              <span className="sr-only">{transportShifts[timeIndex]}: </span>
              {time ? (
                <span className="transport-stop-hour">{time}</span>
              ) : (
                <span className="transport-unavailable">
                  <span aria-hidden="true">–</span>
                  <span className="sr-only">Sin servicio</span>
                </span>
              )}
            </div>
          ) : null
        )}
      </div>
    </li>
  )
}

type TransportRouteCardProps = {
  route: TransportRoute & { visibleStops: readonly VisibleStop[] }
  isOpen: boolean
  isFiltered: boolean
  searchQuery: string
  shift: number | null
  onToggle: () => void
}

export function TransportRouteCard({
  route,
  isOpen,
  isFiltered,
  searchQuery,
  shift,
  onToggle,
}: TransportRouteCardProps) {
  const reducedMotion = useReducedMotion()
  const { contact } = useSiteSettings()
  const [showContacts, setShowContacts] = useState(false)
  const count = route.visibleStops.length
  const stopNoun = count === 1 ? "parada" : "paradas"
  const foundSuffix = isFiltered
    ? count === 1
      ? " encontrada"
      : " encontradas"
    : ""
  const stopCount = `${count} ${stopNoun}${foundSuffix}`
  const routeNumber = route.code.replace(/^R/i, "")
  const toggleAriaLabel = `Ruta ${routeNumber}, ${route.name}, ${stopCount}`
  const routeMessage = `Hola, me gustaría confirmar paradas y horarios de la ruta ${route.code} (${route.name}) de ViñoPlastic.`

  return (
    <article
      className={cn("transport-route", isOpen && "is-open")}
      id={route.id}
    >
      <h2 className="transport-route-heading">
        <button
          aria-controls={`${route.id}-stops`}
          aria-expanded={isOpen}
          aria-label={toggleAriaLabel}
          className="transport-route-toggle"
          onClick={() => {
            if (isOpen) setShowContacts(false)
            onToggle()
          }}
          type="button"
        >
          <span aria-hidden="true" className="transport-route-id tabular-nums">
            {route.code}
          </span>
          <span aria-hidden="true" className="transport-route-summary">
            <span className="transport-route-name">
              <HighlightedText query={searchQuery} text={route.name} />
            </span>
            <span className="transport-route-count tabular-nums">
              {stopCount}
            </span>
          </span>
          <span aria-hidden="true" className="transport-route-action">
            <span className="transport-route-action-label">
              {isOpen ? "Ocultar" : "Ver paradas"}
            </span>
            <ChevronDown className="transport-route-chevron" />
          </span>
        </button>
      </h2>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="transport-route-panel"
            exit={
              reducedMotion ? undefined : { opacity: 0, y: -motionDistance.sm }
            }
            id={`${route.id}-stops`}
            initial={
              reducedMotion ? false : { opacity: 0, y: -motionDistance.sm }
            }
            transition={
              reducedMotion
                ? instantTransition
                : { duration: motionDuration.fast, ease: motionEase.emphasized }
            }
          >
            <div
              aria-hidden="true"
              className={cn(
                "transport-stops-header",
                shift !== null && "transport-stops-header-single"
              )}
            >
              <span className="transport-stops-header-stop">Parada</span>
              <div
                className={cn(
                  "transport-stops-header-shifts",
                  shift !== null && "transport-stops-header-shifts-single"
                )}
              >
                {shift === null ? (
                  transportShifts.map((label, index) => (
                    <span key={label}>
                      <span className="transport-shift-short">
                        {transportShiftShortLabels[index]} turno
                      </span>
                      <span className="transport-shift-full">{label}</span>
                    </span>
                  ))
                ) : (
                  <span>{transportShifts[shift]}</span>
                )}
              </div>
            </div>

            <ol className="transport-stops">
              {route.visibleStops.map(({ stop, index }) => (
                <StopItem
                  index={index}
                  key={`${route.id}-${index}`}
                  searchQuery={searchQuery}
                  shift={shift}
                  stop={stop}
                />
              ))}
            </ol>

            <footer className="transport-route-footer">
              <AnimatePresence initial={false} mode="wait">
                {showContacts ? (
                  <motion.div
                    animate={{ opacity: 1, y: 0 }}
                    className="transport-route-contacts"
                    exit={
                      reducedMotion
                        ? undefined
                        : { opacity: 0, y: -motionDistance.sm }
                    }
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: motionDistance.sm }
                    }
                    key="contacts"
                    transition={
                      reducedMotion
                        ? instantTransition
                        : {
                            duration: motionDuration.fast,
                            ease: motionEase.emphasized,
                          }
                    }
                  >
                    <p className="transport-route-contacts-hint">
                      Elige una línea de Reclutamiento para consultar esta ruta
                      por WhatsApp:
                    </p>
                    <ul className="transport-route-whatsapp-list">
                      {contact.phones.map(({ label, number, whatsapp }) => (
                        <li key={whatsapp}>
                          <WhatsAppLink
                            label={label}
                            message={routeMessage}
                            number={number}
                            whatsapp={whatsapp}
                          />
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reducedMotion
                        ? undefined
                        : { opacity: 0, y: -motionDistance.sm }
                    }
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: motionDistance.sm }
                    }
                    key="trigger"
                    transition={
                      reducedMotion
                        ? instantTransition
                        : {
                            duration: motionDuration.fast,
                            ease: motionEase.standard,
                          }
                    }
                  >
                    <Button
                      aria-expanded={showContacts}
                      onClick={() => setShowContacts(true)}
                      size="default"
                      type="button"
                      variant="brandOutline"
                    >
                      Preguntar por esta ruta
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}

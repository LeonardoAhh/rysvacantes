import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  transportShifts,
  type TransportRoute,
  type TransportStop,
} from "./transport-routes"
import "./transport-route-card.css"

type VisibleStop = {
  stop: TransportStop
  index: number
}

function StopItem({
  stop,
  index,
  shift,
}: {
  stop: TransportStop
  index: number
  shift: number | null
}) {
  return (
    <li className="transport-stop">
      <span aria-hidden="true" className="transport-stop-number tabular-nums">
        {index + 1}
      </span>
      <div className="transport-stop-info">
        <strong>{stop.area}</strong>
        <span>{stop.reference}</span>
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
              <span className="transport-stop-shift">
                {transportShifts[timeIndex]}
              </span>
              <span className={time ? "transport-stop-hour" : "transport-unavailable"}>
                {time ?? "Sin servicio"}
              </span>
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
  shift: number | null
  onToggle: () => void
}

export function TransportRouteCard({
  route,
  isOpen,
  isFiltered,
  shift,
  onToggle,
}: TransportRouteCardProps) {
  const stopCount = `${route.visibleStops.length} ${
    route.visibleStops.length === 1 ? "parada" : "paradas"
  }${isFiltered ? " encontradas" : ""}`

  return (
    <article
      className={cn("transport-route", isOpen && "is-open")}
      id={route.id}
    >
      <h2 className="transport-route-heading">
        <button
          aria-controls={`${route.id}-stops`}
          aria-expanded={isOpen}
          className="transport-route-toggle"
          onClick={onToggle}
          type="button"
        >
          <span className="transport-route-id tabular-nums">
            {route.id.toUpperCase()}
          </span>
          <span className="transport-route-summary">
            <span className="transport-route-name">{route.name}</span>
            <span className="transport-route-count tabular-nums">
              {stopCount}
            </span>
          </span>
          <span className="transport-route-action">
            <span>{isOpen ? "Ocultar" : "Ver paradas"}</span>
            <ChevronDown
              aria-hidden="true"
              className="transport-route-chevron"
            />
          </span>
        </button>
      </h2>
      <div
        aria-hidden={!isOpen}
        className="transport-route-panel"
        id={`${route.id}-stops`}
        inert={!isOpen}
      >
        <div className="transport-route-panel-inner">
          <ol className="transport-stops">
            {route.visibleStops.map(({ stop, index }) => (
              <StopItem
                index={index}
                key={`${route.id}-${index}`}
                shift={shift}
                stop={stop}
              />
            ))}
          </ol>
        </div>
      </div>
    </article>
  )
}

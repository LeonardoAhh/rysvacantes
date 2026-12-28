import { Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  transportShifts,
  type TransportRoute,
  type TransportStop,
} from "@/features/transport/transport-routes"
import { SettingsSection, useSettingDraft } from "./settings-draft"
import { moveItem, SettingsRowMenu } from "./settings-list-editor"
import type { TransportSettings } from "./site-settings-types"

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/
const clean = (value: string) => value.replace(/\s+/g, " ").trim()
const emptyStop: TransportStop = {
  area: "",
  reference: "",
  times: [null, null, null],
}

function withTime(
  times: TransportStop["times"],
  index: number,
  value: string | null
): TransportStop["times"] {
  const next: [string | null, string | null, string | null] = [...times]
  next[index] = value
  return next
}

function routeId(code: string, taken: Set<string>) {
  const base =
    code
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "ruta"
  let id = base
  for (let suffix = 2; taken.has(id); suffix += 1) id = `${base}-${suffix}`
  return id
}

function prepare(draft: TransportSettings): TransportSettings {
  const taken = new Set<string>()
  return {
    routes: draft.routes.map((route) => {
      const code = clean(route.code).toUpperCase()
      // New routes get an id from their code; existing ids stay so shared links keep working.
      const id =
        route.id && !taken.has(route.id) ? route.id : routeId(code, taken)
      taken.add(id)
      return {
        id,
        code,
        name: clean(route.name),
        stops: route.stops
          .map((stop): TransportStop => ({
            area: clean(stop.area),
            reference: clean(stop.reference),
            times: [
              stop.times[0] || null,
              stop.times[1] || null,
              stop.times[2] || null,
            ],
          }))
          .filter(
            (stop) => stop.area || stop.reference || stop.times.some(Boolean)
          ),
      }
    }),
  }
}

function validate(draft: TransportSettings) {
  if (draft.routes.length === 0) return "Agrega al menos una ruta."
  const codes = new Set<string>()
  for (const [index, route] of draft.routes.entries()) {
    const name = route.code || `Ruta ${index + 1}`
    if (!route.code || !route.name) return `${name}: escribe código y nombre.`
    if (codes.has(route.code)) return `El código ${route.code} está repetido.`
    codes.add(route.code)
    if (route.stops.length === 0) return `${name}: agrega al menos una parada.`
    for (const [stopIndex, stop] of route.stops.entries()) {
      const where = `${name}, parada ${stopIndex + 1}`
      if (!stop.area || !stop.reference)
        return `${where}: escribe zona y referencia.`
      if (!stop.times.some(Boolean))
        return `${where}: pon la hora de al menos un turno.`
      if (stop.times.some((time) => time !== null && !timePattern.test(time)))
        return `${where}: usa horas como 05:40.`
    }
  }
  return null
}

function StopFields({
  routeKey,
  stop,
  index,
  count,
  onChange,
  onMove,
  onRemove,
}: {
  routeKey: number
  stop: TransportStop
  index: number
  count: number
  onChange: (stop: TransportStop) => void
  onMove: (to: number) => void
  onRemove: () => void
}) {
  const id = `settings-route-${routeKey}-stop-${index}`
  return (
    <li className="settings-card settings-card-row">
      <div className="settings-card-fields">
        <div className="settings-field">
          <Label htmlFor={`${id}-area`}>Zona</Label>
          <Input
            id={`${id}-area`}
            maxLength={80}
            onChange={(event) =>
              onChange({ ...stop, area: event.target.value })
            }
            value={stop.area}
          />
        </div>
        <div className="settings-field">
          <Label htmlFor={`${id}-reference`}>Referencia</Label>
          <Input
            id={`${id}-reference`}
            maxLength={160}
            onChange={(event) =>
              onChange({ ...stop, reference: event.target.value })
            }
            value={stop.reference}
          />
        </div>
        <fieldset className="settings-times">
          <legend>Hora de paso (vacío si no pasa)</legend>
          {transportShifts.map((shift, shiftIndex) => (
            <div className="settings-field" key={shift}>
              <Label htmlFor={`${id}-time-${shiftIndex}`}>{shift}</Label>
              <Input
                id={`${id}-time-${shiftIndex}`}
                onChange={(event) =>
                  onChange({
                    ...stop,
                    times: withTime(
                      stop.times,
                      shiftIndex,
                      event.target.value || null
                    ),
                  })
                }
                step={60}
                type="time"
                value={stop.times[shiftIndex] ?? ""}
              />
            </div>
          ))}
        </fieldset>
      </div>
      <SettingsRowMenu
        count={count}
        index={index}
        label={stop.reference || `parada ${index + 1}`}
        onMove={onMove}
        onRemove={onRemove}
      />
    </li>
  )
}

export function TransportEditor() {
  const { draft, update, bar } = useSettingDraft("transport", validate, prepare)

  function setRoute(index: number, route: TransportRoute) {
    update({
      routes: draft.routes.map((current, position) =>
        position === index ? route : current
      ),
    })
  }

  return (
    <div className="settings-panel">
      <p className="settings-hint">
        Rutas para personal contratado. Las horas vacías se muestran como «no
        pasa en este turno».
      </p>
      <div className="settings-sections">
        {draft.routes.map((route, routeIndex) => (
          <SettingsSection
            defaultOpen={!route.id}
            key={routeIndex}
            meta={`${route.stops.length} ${route.stops.length === 1 ? "parada" : "paradas"}`}
            title={
              [route.code, route.name].filter(Boolean).join(" · ") ||
              "Ruta nueva"
            }
          >
            <div className="settings-grid">
              <div className="settings-field">
                <Label htmlFor={`settings-route-${routeIndex}-code`}>
                  Código
                </Label>
                <Input
                  id={`settings-route-${routeIndex}-code`}
                  maxLength={8}
                  onChange={(event) =>
                    setRoute(routeIndex, { ...route, code: event.target.value })
                  }
                  placeholder="R7"
                  value={route.code}
                />
              </div>
              <div className="settings-field">
                <Label htmlFor={`settings-route-${routeIndex}-name`}>
                  Nombre
                </Label>
                <Input
                  id={`settings-route-${routeIndex}-name`}
                  maxLength={80}
                  onChange={(event) =>
                    setRoute(routeIndex, { ...route, name: event.target.value })
                  }
                  value={route.name}
                />
              </div>
            </div>
            <ol className="settings-cards">
              {route.stops.map((stop, stopIndex) => (
                <StopFields
                  count={route.stops.length}
                  index={stopIndex}
                  key={stopIndex}
                  onChange={(next) =>
                    setRoute(routeIndex, {
                      ...route,
                      stops: route.stops.map((current, position) =>
                        position === stopIndex ? next : current
                      ),
                    })
                  }
                  onMove={(to) =>
                    setRoute(routeIndex, {
                      ...route,
                      stops: moveItem(route.stops, stopIndex, to),
                    })
                  }
                  onRemove={() =>
                    setRoute(routeIndex, {
                      ...route,
                      stops: route.stops.filter(
                        (_, position) => position !== stopIndex
                      ),
                    })
                  }
                  routeKey={routeIndex}
                  stop={stop}
                />
              ))}
            </ol>
            <div className="settings-actions">
              <Button
                onClick={() =>
                  setRoute(routeIndex, {
                    ...route,
                    stops: [...route.stops, emptyStop],
                  })
                }
                size="lg"
                type="button"
                variant="outline"
              >
                <Plus aria-hidden="true" />
                Agregar parada
              </Button>
              <Button
                onClick={() =>
                  update({
                    routes: draft.routes.filter(
                      (_, position) => position !== routeIndex
                    ),
                  })
                }
                size="lg"
                type="button"
                variant="ghost"
              >
                Quitar ruta
              </Button>
            </div>
          </SettingsSection>
        ))}
      </div>
      <Button
        onClick={() =>
          update({
            routes: [
              ...draft.routes,
              { id: "", code: "", name: "", stops: [emptyStop] },
            ],
          })
        }
        size="lg"
        type="button"
        variant="outline"
      >
        <Plus aria-hidden="true" />
        Agregar ruta
      </Button>
      {bar}
    </div>
  )
}

import { Checkbox } from "@workspace/ui/components/checkbox"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { useSettingDraft } from "./settings-draft"
import { SettingsListEditor } from "./settings-list-editor"
import type { InterviewRules } from "./site-settings-types"

const weekdayLabels = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
// Same bounds the SQL clamps to in interview_slots().
const hours = Array.from({ length: 15 }, (_, index) => index + 6)
const datePattern = /^\d{4}-\d{2}-\d{2}$/

function prepare(draft: InterviewRules): InterviewRules {
  return {
    ...draft,
    weekdays: [...draft.weekdays].sort((a, b) => a - b),
    closedDates: [
      ...new Set(draft.closedDates.map((date) => date.trim()).filter(Boolean)),
    ].sort(),
  }
}

function validate(draft: InterviewRules) {
  if (draft.weekdays.length === 0) return "Elige al menos un día de la semana."
  if (draft.firstHour > draft.lastHour)
    return "La primera hora debe ser antes o igual que la última."
  if (
    !Number.isInteger(draft.capacity) ||
    draft.capacity < 1 ||
    draft.capacity > 50
  )
    return "El cupo por horario debe ser de 1 a 50 personas."
  if (
    !Number.isInteger(draft.daysAhead) ||
    draft.daysAhead < 1 ||
    draft.daysAhead > 60
  )
    return "Los días a mostrar deben ser de 1 a 60."
  const invalid = draft.closedDates.find(
    (date) => !datePattern.test(date) || Number.isNaN(Date.parse(date))
  )
  return invalid ? `«${invalid}» no es una fecha válida.` : null
}

function HourSelect({
  id,
  value,
  onChange,
}: {
  id: string
  value: number
  onChange: (hour: number) => void
}) {
  return (
    <Select
      onValueChange={(next) =>
        typeof next === "string" && onChange(Number(next))
      }
      value={String(value)}
    >
      <SelectTrigger id={id}>
        <SelectValue>{`${value}:00`}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {hours.map((hour) => (
          <SelectItem key={hour} value={String(hour)}>
            {`${hour}:00`}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function InterviewRulesEditor() {
  const { draft, update, bar } = useSettingDraft(
    "interviews",
    validate,
    prepare
  )
  const slotCount = Math.max(0, draft.lastHour - draft.firstHour + 1)

  return (
    <div className="settings-panel">
      <p className="settings-hint">
        Horarios que se ofrecen en Agendar entrevista. Los días festivos
        oficiales ya se excluyen solos.
      </p>

      <fieldset className="settings-group">
        <legend>Días con entrevistas</legend>
        <div className="settings-weekdays">
          {weekdayLabels.map((label, index) => {
            const day = index + 1
            const id = `settings-weekday-${day}`
            return (
              <div className="settings-check" key={day}>
                <Checkbox
                  checked={draft.weekdays.includes(day)}
                  id={id}
                  onCheckedChange={(checked) =>
                    update({
                      ...draft,
                      weekdays: checked
                        ? [...draft.weekdays, day]
                        : draft.weekdays.filter((current) => current !== day),
                    })
                  }
                />
                <Label htmlFor={id}>{label}</Label>
              </div>
            )
          })}
        </div>
      </fieldset>

      <div className="settings-grid">
        <div className="settings-field">
          <Label htmlFor="settings-first-hour">Primera entrevista</Label>
          <HourSelect
            id="settings-first-hour"
            onChange={(firstHour) => update({ ...draft, firstHour })}
            value={draft.firstHour}
          />
        </div>
        <div className="settings-field">
          <Label htmlFor="settings-last-hour">Última entrevista</Label>
          <HourSelect
            id="settings-last-hour"
            onChange={(lastHour) => update({ ...draft, lastHour })}
            value={draft.lastHour}
          />
        </div>
        <div className="settings-field">
          <Label htmlFor="settings-capacity">Personas por horario</Label>
          <Input
            id="settings-capacity"
            inputMode="numeric"
            max={50}
            min={1}
            onChange={(event) =>
              update({ ...draft, capacity: Number(event.target.value) })
            }
            type="number"
            value={draft.capacity || ""}
          />
        </div>
        <div className="settings-field">
          <Label htmlFor="settings-days-ahead">Días a mostrar</Label>
          <Input
            id="settings-days-ahead"
            inputMode="numeric"
            max={60}
            min={1}
            onChange={(event) =>
              update({ ...draft, daysAhead: Number(event.target.value) })
            }
            type="number"
            value={draft.daysAhead || ""}
          />
        </div>
      </div>
      <p className="settings-hint tabular-nums">
        {slotCount} {slotCount === 1 ? "horario" : "horarios"} por día, cada
        hora en punto.
      </p>

      <fieldset className="settings-group">
        <legend>Días sin entrevistas</legend>
        <p className="settings-hint">
          Fechas puntuales, por ejemplo inventario o capacitación.
        </p>
        <SettingsListEditor
          itemLabel="fecha"
          items={draft.closedDates}
          label="Días sin entrevistas"
          maxLength={10}
          onChange={(closedDates) => update({ ...draft, closedDates })}
          type="date"
        />
      </fieldset>
      {bar}
    </div>
  )
}

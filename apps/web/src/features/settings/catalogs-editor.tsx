import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import {
  vacancyCatalogFields,
  type VacancyCatalogField,
  type VacancyCatalogs,
} from "@/features/vacancies/vacancy-catalog-defaults"
import {
  listProblem,
  SettingsSection,
  trimList,
  useSettingDraft,
} from "./settings-draft"
import { SettingsListEditor } from "./settings-list-editor"

const catalogLabels: Record<VacancyCatalogField, [string, string]> = {
  area: ["Áreas", "área"],
  shift: ["Turnos", "turno"],
  location: ["Ubicaciones", "ubicación"],
  modality: ["Modalidades", "modalidad"],
  education: ["Escolaridad", "escolaridad"],
  workSchedule: ["Horarios", "horario"],
  workDays: ["Días de trabajo", "días de trabajo"],
  restDays: ["Días de descanso", "días de descanso"],
}

const none = "__none__"

function prepare(draft: VacancyCatalogs): VacancyCatalogs {
  const next = { ...draft }
  for (const field of vacancyCatalogFields) next[field] = trimList(draft[field])
  // Suggestions pointing at removed options are dropped.
  const keep = (
    map: Record<string, string>,
    keys: string[],
    values: string[]
  ) =>
    Object.fromEntries(
      Object.entries(map).filter(
        ([key, value]) => keys.includes(key) && values.includes(value)
      )
    )
  next.shiftSchedules = keep(
    draft.shiftSchedules,
    next.shift,
    next.workSchedule
  )
  next.restDaysByWorkDays = keep(
    draft.restDaysByWorkDays,
    next.workDays,
    next.restDays
  )
  return next
}

function validate(draft: VacancyCatalogs) {
  for (const field of vacancyCatalogFields) {
    const problem = listProblem(catalogLabels[field][0], draft[field])
    if (problem) return problem
  }
  return null
}

function SuggestionMap({
  title,
  keyLabel,
  keys,
  options,
  map,
  onChange,
}: {
  title: string
  keyLabel: string
  keys: readonly string[]
  options: readonly string[]
  map: Record<string, string>
  onChange: (map: Record<string, string>) => void
}) {
  return (
    <SettingsSection title={title}>
      <p className="settings-hint">
        Se llena solo en el formulario de vacantes al elegir {keyLabel}.
      </p>
      <div className="settings-pairs">
        {keys.filter(Boolean).map((key, index) => {
          const id = `${title}-${index}`.replace(/\s+/g, "-")
          const value = map[key] && options.includes(map[key]) ? map[key] : none
          return (
            <div className="settings-pair" key={key}>
              <Label htmlFor={id}>{key}</Label>
              <Select
                onValueChange={(next) => {
                  if (typeof next !== "string") return
                  const rest = Object.fromEntries(
                    Object.entries(map).filter(([current]) => current !== key)
                  )
                  onChange(next === none ? rest : { ...rest, [key]: next })
                }}
                value={value}
              >
                <SelectTrigger id={id}>
                  <SelectValue>
                    {value === none ? "Sin sugerencia" : value}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={none}>Sin sugerencia</SelectItem>
                  {options.filter(Boolean).map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )
        })}
      </div>
    </SettingsSection>
  )
}

export function CatalogsEditor() {
  const { draft, update, bar } = useSettingDraft("catalogs", validate, prepare)

  return (
    <div className="settings-panel">
      <p className="settings-hint">
        Opciones de las listas del formulario de vacantes. Quitar una opción no
        cambia las vacantes que ya la usan.
      </p>
      <div className="settings-sections">
        {vacancyCatalogFields.map((field) => {
          const [label, itemLabel] = catalogLabels[field]
          return (
            <SettingsSection
              key={field}
              meta={String(draft[field].filter(Boolean).length)}
              title={label}
            >
              <SettingsListEditor
                itemLabel={itemLabel}
                items={draft[field]}
                label={label}
                maxLength={60}
                onChange={(items) => update({ ...draft, [field]: items })}
              />
            </SettingsSection>
          )
        })}
        <SuggestionMap
          keyLabel="el turno"
          keys={draft.shift}
          map={draft.shiftSchedules}
          onChange={(shiftSchedules) => update({ ...draft, shiftSchedules })}
          options={draft.workSchedule}
          title="Horario sugerido por turno"
        />
        <SuggestionMap
          keyLabel="los días de trabajo"
          keys={draft.workDays}
          map={draft.restDaysByWorkDays}
          onChange={(restDaysByWorkDays) =>
            update({ ...draft, restDaysByWorkDays })
          }
          options={draft.restDays}
          title="Descanso según días de trabajo"
        />
      </div>
      {bar}
    </div>
  )
}

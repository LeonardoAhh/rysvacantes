import { getSiteSettings } from "@/features/settings/site-settings-store"
import { normalizeText } from "@/lib/text"
import { vacancyCatalogFields } from "./vacancy-catalog-defaults"

export const defaultEmploymentType = "Tiempo completo"

export const vacancyOptionFields = [
  ...vacancyCatalogFields,
  "employmentType",
] as const

export type VacancyOptionField = (typeof vacancyOptionFields)[number]

/** Live option list: employment type is fixed because it maps to schema.org codes. */
export function getVacancyOptions(
  field: VacancyOptionField
): readonly string[] {
  return field === "employmentType"
    ? [defaultEmploymentType]
    : getSiteSettings().catalogs[field]
}

export function restDaysForWorkDays(workDays: string): string | null {
  const map = getSiteSettings().catalogs.restDaysByWorkDays
  return Object.hasOwn(map, workDays) ? map[workDays] : null
}

export function suggestedScheduleForShift(shift: string): string | null {
  const map = getSiteSettings().catalogs.shiftSchedules
  return Object.hasOwn(map, shift) ? map[shift] : null
}

export function isVacancyOptionField(
  field: string
): field is VacancyOptionField {
  return (vacancyOptionFields as readonly string[]).includes(field)
}

function optionKey(value: string) {
  return normalizeText(value)
}

const aliases: Partial<Record<VacancyOptionField, Record<string, string>>> = {
  shift: {
    "1": "Turno 1",
    "2": "Turno 2",
    "3": "Turno 3",
    "4": "Turno 4",
    "rolar turnos": "Rolados",
    "turnos rolados": "Rolados",
  },
  workSchedule: {
    "06:00 a 14:00": "6:00 - 14:00",
    "6:00 a 14:00": "6:00 - 14:00",
    "06:00 - 14:00": "6:00 - 14:00",
    "14:00 a 22:00": "14:00 - 22:00",
    "22:00 a 06:00": "22:00 - 6:00",
    "22:00 a 6:00": "22:00 - 6:00",
    "22:00 - 06:00": "22:00 - 6:00",
  },
  workDays: {
    "lunes a sabado": "Lun - Sab",
    "miercoles a domingo": "Mie - Dom",
    "viernes a martes": "Vie - Mar",
  },
  restDays: {
    domingo: "Dom",
    "lunes y martes": "Lun - Mar",
    "miercoles y jueves": "Mie - Jue",
  },
}

export function normalizeVacancyOption(
  field: VacancyOptionField,
  value: string
) {
  const key = optionKey(value)
  const fieldAliases = aliases[field]
  const alias =
    fieldAliases && Object.hasOwn(fieldAliases, key)
      ? fieldAliases[key]
      : undefined
  return (
    getVacancyOptions(field).find((option) => optionKey(option) === key) ??
    alias ??
    value.trim()
  )
}

export function formatVacancySalary(value: string) {
  const amount = value.replace(/\$/g, "").trim()
  return amount ? `$${amount}` : ""
}

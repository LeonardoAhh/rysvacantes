import {
  hiringCopies,
  hiringOriginals,
} from "@/features/interviews/interview-documents"
import { transportRoutes } from "@/features/transport/transport-routes"
import type { TransportRoute } from "@/features/transport/transport-types"
import {
  defaultVacancyCatalogs,
  vacancyCatalogFields,
  type VacancyCatalogs,
} from "@/features/vacancies/vacancy-catalog-defaults"
import {
  recruitmentEmail,
  recruitmentPhones,
  type RecruitmentPhone,
} from "@/lib/recruitment-contact"

export type ContactSettings = { email: string; phones: RecruitmentPhone[] }
export type DocumentSettings = { originals: string[]; copies: string[] }
export type TransportSettings = { routes: TransportRoute[] }
export type InterviewRules = {
  /** ISO weekday: 1 = lunes … 7 = domingo. */
  weekdays: number[]
  firstHour: number
  lastHour: number
  capacity: number
  daysAhead: number
  /** YYYY-MM-DD dates with no interviews, on top of legal holidays. */
  closedDates: string[]
}

export type SiteSettings = {
  catalogs: VacancyCatalogs
  contact: ContactSettings
  transport: TransportSettings
  documents: DocumentSettings
  interviews: InterviewRules
}

export type SiteSettingKey = keyof SiteSettings

export const siteSettingKeys = [
  "catalogs",
  "contact",
  "transport",
  "documents",
  "interviews",
] as const satisfies readonly SiteSettingKey[]

export const defaultSiteSettings: SiteSettings = {
  catalogs: defaultVacancyCatalogs,
  contact: { email: recruitmentEmail, phones: [...recruitmentPhones] },
  transport: { routes: [...transportRoutes] },
  documents: { originals: [...hiringOriginals], copies: [...hiringCopies] },
  interviews: {
    weekdays: [1, 2, 3, 4, 5],
    firstHour: 9,
    lastHour: 13,
    capacity: 5,
    daysAhead: 14,
    closedDates: [],
  },
}

type Json = Record<string, unknown>
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value)
const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string")
const isStringMap = (value: unknown): value is Record<string, string> =>
  isObject(value) &&
  Object.values(value).every((item) => typeof item === "string")

function isTransportRoute(value: unknown): value is TransportRoute {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.code === "string" &&
    typeof value.name === "string" &&
    Array.isArray(value.stops) &&
    value.stops.every(
      (stop) =>
        isObject(stop) &&
        typeof stop.area === "string" &&
        typeof stop.reference === "string" &&
        Array.isArray(stop.times) &&
        stop.times.length === 3 &&
        stop.times.every((time) => time === null || typeof time === "string")
    )
  )
}

/** Keeps the default for any part of a stored block that does not have the expected shape. */
export function parseSiteSetting<Key extends SiteSettingKey>(
  key: Key,
  value: unknown
): SiteSettings[Key] {
  const fallback = defaultSiteSettings[key]
  if (!isObject(value)) return fallback

  if (key === "catalogs") {
    const base = fallback as VacancyCatalogs
    const catalogs = { ...base }
    for (const field of vacancyCatalogFields) {
      const list = value[field]
      if (isStringList(list) && list.length > 0) catalogs[field] = list
    }
    if (isStringMap(value.shiftSchedules))
      catalogs.shiftSchedules = value.shiftSchedules
    if (isStringMap(value.restDaysByWorkDays))
      catalogs.restDaysByWorkDays = value.restDaysByWorkDays
    return catalogs as SiteSettings[Key]
  }

  if (key === "contact") {
    const phones = value.phones
    const valid =
      typeof value.email === "string" &&
      Array.isArray(phones) &&
      phones.length > 0 &&
      phones.every(
        (phone) =>
          isObject(phone) &&
          typeof phone.label === "string" &&
          typeof phone.number === "string" &&
          typeof phone.whatsapp === "string"
      )
    return (valid ? value : fallback) as SiteSettings[Key]
  }

  if (key === "transport") {
    const routes = value.routes
    const valid = Array.isArray(routes) && routes.every(isTransportRoute)
    return (valid ? value : fallback) as SiteSettings[Key]
  }

  if (key === "documents") {
    const valid = isStringList(value.originals) && isStringList(value.copies)
    return (valid ? value : fallback) as SiteSettings[Key]
  }

  const rules = value as Partial<Record<keyof InterviewRules, unknown>>
  const valid =
    Array.isArray(rules.weekdays) &&
    rules.weekdays.every(Number.isInteger) &&
    [rules.firstHour, rules.lastHour, rules.capacity, rules.daysAhead].every(
      Number.isInteger
    ) &&
    isStringList(rules.closedDates)
  return (valid ? value : fallback) as SiteSettings[Key]
}

import { isPending } from "@/lib/text"
import {
  isMeaningfulVacancyDetail,
  isVacancySalaryPeriod,
  isVacancyStatus,
  type Vacancy,
  type VacancyFormValues,
} from "./vacancy-types"
import {
  getVacancyBenefits,
  isValidSavingsRate,
  legalBenefitsLabel,
  parseBenefitSelection,
  serializeBenefitSelection,
} from "./vacancy-benefits"
import { vacancyFieldOrder } from "./vacancy-form-steps"
import { splitVacancyShiftFromTitle } from "./vacancy-shift"
import {
  defaultEmploymentType,
  formatVacancySalary,
  isVacancyOptionField,
  normalizeVacancyOption,
  restDaysForWorkDays,
  suggestedScheduleForShift,
  vacancyOptionFields,
} from "./vacancy-options"
import {
  fixShoutedTitle,
  formatSalaryText,
  formattedSalaryPattern,
  salaryExample,
} from "./vacancy-text-format"

export { vacancyFieldOrder }

function normalizeSalary(value: string) {
  return formatSalaryText(value) ?? formatVacancySalary(value)
}

// shortcut: DB schema and RLS still require a non-null future deadline; remove once deadline is dropped in SQL.
const openEndedVacancyDeadline = "9999-12-31"

export const emptyVacancyForm: VacancyFormValues = {
  title: "",
  shift: "",
  area: "",
  location: "",
  modality: "",
  employmentType: defaultEmploymentType,
  description: "",
  education: "",
  experience: "",
  requirements: "",
  workSchedule: "",
  workDays: "",
  restDays: "",
  salary: "",
  salaryPeriod: null,
  benefits: legalBenefitsLabel,
  status: "draft",
  deadline: openEndedVacancyDeadline,
}

export function getInitialVacancyForm(
  vacancy: Vacancy | null
): VacancyFormValues {
  if (!vacancy) return emptyVacancyForm

  const editableDetail = (value: string) =>
    vacancy.isDemo && isPending(value) ? "" : value
  const position = splitVacancyShiftFromTitle(vacancy.title, vacancy.shift)

  const values = {
    title: position.title,
    shift: position.shift,
    area: vacancy.area,
    location: vacancy.location,
    modality: vacancy.modality,
    employmentType: vacancy.employmentType || defaultEmploymentType,
    description: vacancy.isDemo ? "" : vacancy.description,
    education: vacancy.education,
    experience: vacancy.experience,
    requirements: vacancy.requirements,
    workSchedule: editableDetail(vacancy.workSchedule),
    workDays: editableDetail(vacancy.workDays),
    restDays: editableDetail(vacancy.restDays),
    salary: editableDetail(vacancy.salary),
    salaryPeriod: vacancy.salaryPeriod,
    benefits: serializeBenefitSelection(
      parseBenefitSelection(editableDetail(vacancy.benefits))
    ),
    status: vacancy.status,
    deadline: openEndedVacancyDeadline,
  } satisfies VacancyFormValues
  for (const field of vacancyOptionFields) {
    values[field] = normalizeVacancyOption(field, values[field])
  }
  values.salary = normalizeSalary(values.salary)
  return values
}

export const vacancyTextFields = {
  title: { label: "Puesto", maxLength: 100, capitalize: true },
  shift: { label: "Turno", maxLength: 40, capitalize: true },
  area: { label: "Área", maxLength: 80, capitalize: true },
  location: { label: "Ubicación", maxLength: 100, capitalize: true },
  modality: { label: "Modalidad", maxLength: 60, capitalize: true },
  employmentType: { label: "Tipo de empleo", maxLength: 60, capitalize: true },
  description: { label: "Descripción", maxLength: 2400, capitalize: true },
  education: { label: "Escolaridad", maxLength: 160, capitalize: true },
  experience: { label: "Experiencia", maxLength: 400, capitalize: true },
  requirements: {
    label: "Conocimientos y habilidades",
    maxLength: 1600,
    capitalize: true,
  },
  workSchedule: { label: "Horario laboral", maxLength: 120, capitalize: false },
  workDays: { label: "Días de trabajo", maxLength: 120, capitalize: true },
  restDays: { label: "Días de descanso", maxLength: 120, capitalize: true },
  salary: { label: "Sueldo bruto", maxLength: 120, capitalize: false },
  benefits: { label: "Prestaciones", maxLength: 1200, capitalize: true },
} as const

export type VacancyTextField = keyof typeof vacancyTextFields
export type VacancyFormErrors = Partial<Record<keyof VacancyFormValues, string>>

const detailFields = new Set<VacancyTextField>([
  "description",
  "workSchedule",
  "workDays",
  "restDays",
  "salary",
  "benefits",
])
const profileFields = new Set<VacancyTextField>([
  "education",
  "experience",
  "requirements",
])
const multilineFields = new Set<VacancyTextField>([
  "description",
  "requirements",
])
const unsupportedCharacters = /[\p{Cc}\p{Cf}\p{Extended_Pictographic}]/u
const meaningfulContent = /[\p{L}\p{N}]/u

export function isVacancyTextField(field: string): field is VacancyTextField {
  return Object.hasOwn(vacancyTextFields, field)
}

export function normalizeVacancyField(field: VacancyTextField, value: string) {
  if (isVacancyOptionField(field)) return normalizeVacancyOption(field, value)
  if (field === "salary") return normalizeSalary(value)
  if (field === "title") value = fixShoutedTitle(value)
  if (field === "benefits") {
    const selection = parseBenefitSelection(value)
    return serializeBenefitSelection({
      ...selection,
      other: selection.other.map(capitalizeInitial),
    })
  }

  const multiline = multilineFields.has(field)
  const normalized = multiline
    ? value
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => line.replace(/[\t ]+/g, " ").trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : value.replace(/\s+/g, " ").trim()

  return vacancyTextFields[field].capitalize
    ? capitalizeInitial(normalized)
    : normalized
}

function capitalizeInitial(normalized: string) {
  const firstWord = normalized.match(/^[^\p{L}]*(\p{L}[\p{L}\p{N}]*)/u)?.[1]
  if (firstWord && /\p{Lu}/u.test(firstWord.slice(1))) return normalized
  return normalized.replace(
    /^([^\p{L}]*)(\p{L})/u,
    (_, prefix: string, letter: string) =>
      prefix + letter.toLocaleUpperCase("es-MX")
  )
}

export function normalizeVacancyFields(
  values: VacancyFormValues,
  fields: readonly (keyof VacancyFormValues)[] = vacancyFieldOrder
): VacancyFormValues {
  const normalized = { ...values }
  const fieldSet = new Set(fields)

  for (const field of fields) {
    if (isVacancyTextField(field)) {
      normalized[field] = normalizeVacancyField(field, values[field])
    }
  }

  if (fieldSet.has("title") || fieldSet.has("shift")) {
    const position = splitVacancyShiftFromTitle(
      normalized.title,
      normalized.shift
    )
    normalized.title = position.title
    normalized.shift = position.shift
    if (normalized.shift && !normalized.workSchedule.trim()) {
      const suggested = suggestedScheduleForShift(normalized.shift)
      if (suggested) normalized.workSchedule = suggested
    }
  }

  if (fieldSet.has("employmentType") && !normalized.employmentType.trim()) {
    normalized.employmentType = defaultEmploymentType
  }

  if (fieldSet.has("workDays") || fieldSet.has("restDays")) {
    const derivedRest = restDaysForWorkDays(normalized.workDays)
    if (derivedRest && !normalized.restDays.trim()) {
      normalized.restDays = derivedRest
    }
  }

  return normalized
}

export function normalizeVacancyForm(
  values: VacancyFormValues
): VacancyFormValues {
  return {
    ...normalizeVacancyFields(values, vacancyFieldOrder),
    deadline: openEndedVacancyDeadline,
  }
}

export function validateVacancyForm(
  values: VacancyFormValues,
  fields: readonly (keyof VacancyFormValues)[] = vacancyFieldOrder
): VacancyFormErrors {
  const errors: VacancyFormErrors = {}
  const fieldSet = new Set(fields)

  for (const field of fields) {
    if (!isVacancyTextField(field)) continue
    const value = values[field]
    const { label, maxLength } = vacancyTextFields[field]
    if (profileFields.has(field) && !value.trim()) continue
    if (
      !value.trim() ||
      ((detailFields.has(field) ||
        profileFields.has(field) ||
        isVacancyOptionField(field)) &&
        !isMeaningfulVacancyDetail(
          field === "salary" ? value.replace(/^\$\s*/, "") : value
        ))
    ) {
      errors[field] = isVacancyOptionField(field)
        ? `Selecciona ${label.toLocaleLowerCase("es-MX")}.`
        : `Escribe ${label.toLocaleLowerCase("es-MX")} con información concreta.`
    } else if (value.length > maxLength) {
      errors[field] = `Usa como máximo ${maxLength} caracteres.`
    } else if (
      unsupportedCharacters.test(value.replace(/\n/g, "")) ||
      !meaningfulContent.test(value)
    ) {
      errors[field] =
        "Incluye letras o números y evita emojis o caracteres invisibles."
    }
  }

  if (fieldSet.has("benefits") && !errors.benefits) {
    if (
      getVacancyBenefits(values.benefits).some(
        (benefit) => !isMeaningfulVacancyDetail(benefit)
      )
    ) {
      errors.benefits = "Cada prestación debe contener información concreta."
    } else if (
      !isValidSavingsRate(parseBenefitSelection(values.benefits).savingsRate)
    ) {
      errors.benefits =
        "El porcentaje del fondo de ahorro debe ser mayor que 0 y máximo 100."
    }
  }

  if (
    fieldSet.has("salaryPeriod") &&
    !isVacancySalaryPeriod(values.salaryPeriod)
  ) {
    errors.salaryPeriod = "Selecciona si el sueldo bruto es semanal o mensual."
  }

  if (
    fieldSet.has("salary") &&
    !errors.salary &&
    !formattedSalaryPattern.test(values.salary)
  ) {
    errors.salary = `Escribe solo el importe, por ejemplo ${salaryExample}.`
  }

  if (fieldSet.has("status") && !isVacancyStatus(values.status)) {
    errors.status = "Selecciona un estado válido."
  }

  return errors
}

import type { VacancyFormValues } from "./vacancy-types"

export const vacancyFormSteps = [
  {
    title: "Puesto",
    fields: ["title", "area", "location", "modality", "employmentType"],
  },
  {
    title: "Jornada, sueldo y prestaciones",
    fields: [
      "shift",
      "workSchedule",
      "workDays",
      "restDays",
      "salary",
      "salaryPeriod",
      "benefits",
    ],
  },
  {
    title: "Descripción y requisitos",
    fields: ["description", "education", "experience", "requirements"],
  },
  // Status is chosen with the publish/draft buttons on the preview step.
  { title: "Vista previa", fields: [] },
] as const satisfies readonly {
  title: string
  fields: readonly (keyof VacancyFormValues)[]
}[]

export type VacancyFormStep = 0 | 1 | 2 | 3

export const vacancyFieldOrder: readonly (keyof VacancyFormValues)[] =
  vacancyFormSteps.flatMap((step) => step.fields)

export function getVacancyFieldId(field: keyof VacancyFormValues) {
  return `vacancy-${field.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`
}

export function getFieldStep(field: keyof VacancyFormValues): VacancyFormStep {
  const index = vacancyFormSteps.findIndex((step) =>
    (step.fields as readonly (keyof VacancyFormValues)[]).includes(field)
  )
  return index as VacancyFormStep
}

export function focusVacancyField(field: keyof VacancyFormValues) {
  const fieldElement = document.getElementById(getVacancyFieldId(field))
  const focusableSelector =
    'input:not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled), [tabindex]:not([tabindex="-1"])'
  const focusTarget =
    fieldElement instanceof HTMLElement &&
    fieldElement.matches(focusableSelector)
      ? fieldElement
      : fieldElement?.querySelector<HTMLElement>(focusableSelector)

  focusTarget?.focus()
}

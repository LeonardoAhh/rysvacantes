import { isPending, pendingLabel } from "@/lib/text"
import { formatSalaryText } from "./vacancy-text-format"

export const vacancyStatuses = [
  "draft",
  "published",
  "paused",
  "filled",
] as const

export type VacancyStatus = (typeof vacancyStatuses)[number]

export const vacancySalaryPeriods = ["weekly", "monthly"] as const
export type VacancySalaryPeriod = (typeof vacancySalaryPeriods)[number]

export const vacancySalaryPeriodLabels: Record<VacancySalaryPeriod, string> = {
  weekly: "Semanal",
  monthly: "Mensual",
}

export function isVacancySalaryPeriod(
  value: unknown
): value is VacancySalaryPeriod {
  return value === "weekly" || value === "monthly"
}

export type Vacancy = Readonly<{
  id: string
  version: number
  deletedAt: string | null
  title: string
  shift: string
  area: string
  location: string
  modality: string
  employmentType: string
  description: string
  education: string
  experience: string
  requirements: string
  workSchedule: string
  workDays: string
  restDays: string
  salary: string
  salaryPeriod: VacancySalaryPeriod | null
  benefits: string
  status: VacancyStatus
  deadline: string
  createdAt: string
  isDemo: boolean
}>

export type VacancyFormValues = Omit<
  Vacancy,
  "id" | "isDemo" | "version" | "deletedAt" | "createdAt"
>

export function isMeaningfulVacancyDetail(value: string): boolean {
  return !isPending(value)
}

export function formatVacancyPay(
  vacancy: Pick<Vacancy, "salary" | "salaryPeriod">
) {
  const salary =
    formatSalaryText(vacancy.salary) ?? (vacancy.salary.trim() || pendingLabel)
  const period = vacancy.salaryPeriod
    ? vacancySalaryPeriodLabels[vacancy.salaryPeriod]
    : "Período por definir"
  return `${salary} · ${period}`
}

export function hasCompleteVacancyDetails(vacancy: Vacancy): boolean {
  return [
    vacancy.description,
    vacancy.workSchedule,
    vacancy.workDays,
    vacancy.restDays,
    vacancy.salary,
    vacancy.benefits,
  ].every(isMeaningfulVacancyDetail)
}

export const vacancyStatusLabels: Record<VacancyStatus, string> = {
  draft: "Borrador",
  published: "Publicada",
  paused: "Pausada",
  filled: "Cubierta",
}

export function isVacancyStatus(value: string): value is VacancyStatus {
  return vacancyStatuses.some((status) => status === value)
}

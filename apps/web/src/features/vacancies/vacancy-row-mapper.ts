import type {
  Vacancy,
  VacancyFormValues,
  VacancySalaryPeriod,
  VacancyStatus,
} from "./vacancy-types"

export const vacancyColumns =
  "id,version,deleted_at,title,shift,area,location,modality,employment_type,description,education,experience,requirements,work_schedule,work_days,rest_days,salary,salary_period,benefits,status,deadline,created_at"

export type VacancyRow = {
  id: string
  version: number
  deleted_at: string | null
  title: string
  shift: string
  area: string
  location: string
  modality: string
  employment_type: string
  description: string
  education: string
  experience: string
  requirements: string
  work_schedule: string
  work_days: string
  rest_days: string
  salary: string
  salary_period: VacancySalaryPeriod | null
  benefits: string
  status: VacancyStatus
  deadline: string
  created_at: string
}

export type SearchPublicVacancyRow = VacancyRow & {
  total_count: number
}

export function fromVacancyRow(row: VacancyRow): Vacancy {
  return {
    id: row.id,
    version: row.version,
    deletedAt: row.deleted_at,
    title: row.title,
    shift: row.shift,
    area: row.area,
    location: row.location,
    modality: row.modality,
    employmentType: row.employment_type,
    description: row.description,
    education: row.education ?? "",
    experience: row.experience ?? "",
    requirements: row.requirements ?? "",
    workSchedule: row.work_schedule,
    workDays: row.work_days,
    restDays: row.rest_days,
    salary: row.salary,
    salaryPeriod: row.salary_period,
    benefits: row.benefits,
    status: row.status,
    deadline: row.deadline,
    createdAt: row.created_at,
    isDemo: false,
  }
}

export function toVacancyRow(values: VacancyFormValues) {
  return {
    title: values.title,
    shift: values.shift,
    area: values.area,
    location: values.location,
    modality: values.modality,
    employment_type: values.employmentType,
    description: values.description,
    education: values.education,
    experience: values.experience,
    requirements: values.requirements,
    work_schedule: values.workSchedule,
    work_days: values.workDays,
    rest_days: values.restDays,
    salary: values.salary,
    salary_period: values.salaryPeriod,
    benefits: values.benefits,
    status: values.status,
    deadline: values.deadline,
  }
}

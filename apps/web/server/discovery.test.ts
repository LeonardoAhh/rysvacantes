// Run: node --test server/discovery.test.ts
import assert from "node:assert/strict"
import { test } from "node:test"
import { getVacancyJobPostingData, parseSalaryRange } from "../src/lib/seo.ts"
import { renderLlmsText, renderSitemap } from "./discovery.ts"

const vacancy = {
  id: "abc-123",
  title: "Operador de producción",
  area: "Producción",
  shift: "Turno 1",
  location: "Parque Industrial Querétaro",
  work_schedule: "6:00 - 14:00",
  work_days: "Lun - Sab",
  salary: "$2,500 - $2,800",
  salary_period: "weekly" as const,
  description: "Operar máquinas\nde inyección.",
  deadline: "2027-01-31",
}

test("sitemap and llms.txt list open vacancies", () => {
  const sitemap = renderSitemap([vacancy])
  assert.match(
    sitemap,
    /<loc>https:\/\/www\.vinoplasticrys\.lat\/vacancies<\/loc>/
  )
  assert.match(sitemap, /vacancies\?vacancy=abc-123<\/loc>/)
  const llms = renderLlmsText([vacancy])
  assert.match(llms, /### Operador de producción/)
  assert.match(llms, /Sueldo bruto: \$2,500 - \$2,800 semanal/)
  assert.match(llms, /Descripción: Operar máquinas de inyección\./)
  assert.match(renderLlmsText([]), /No hay vacantes publicadas/)
})

test("salary parsing", () => {
  assert.deepEqual(parseSalaryRange("$2,500 - $2,800"), {
    min: 2500,
    max: 2800,
  })
  assert.deepEqual(parseSalaryRange("$12,000.50"), {
    min: 12000.5,
    max: 12000.5,
  })
  assert.equal(parseSalaryRange("Por definir"), null)
})

test("JobPosting has the fields Google for Jobs requires", () => {
  const data = getVacancyJobPostingData({
    id: "abc-123",
    title: "Operador",
    description: "Operar máquinas.",
    employmentType: "Tiempo completo",
    location: "Iztapalapa",
    area: "Producción",
    shift: "Turno 1",
    education: "Por definir",
    experience: "",
    requirements: "Ninguno",
    workSchedule: "6:00 - 14:00",
    workDays: "Lun - Sab",
    restDays: "Dom",
    salary: "$2,500",
    salaryPeriod: "weekly",
    benefits: "De ley",
    deadline: "2027-01-31",
    createdAt: "2026-12-01T10:00:00Z",
  })
  assert.equal(data.datePosted, "2026-12-01T10:00:00Z")
  assert.equal(data.validThrough, "2027-01-31T23:59:59-06:00")
  assert.equal(data.employmentType, "FULL_TIME")
  assert.equal(data.jobLocation.address.addressLocality, "Iztapalapa")
  assert.deepEqual(data.baseSalary?.value, {
    "@type": "QuantitativeValue",
    value: 2500,
    unitText: "WEEK",
  })
  assert.doesNotMatch(data.description, /Escolaridad|Experiencia/)
  assert.match(data.description, /Requisitos: Ninguno/)
})

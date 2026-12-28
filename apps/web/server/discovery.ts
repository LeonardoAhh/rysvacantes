import { getBusinessDate } from "../src/lib/business-date.ts"
import { companyAddress } from "../src/lib/company-location.ts"
import {
  recruitmentEmail,
  recruitmentPhones,
  type RecruitmentPhone,
} from "../src/lib/recruitment-contact.ts"
import {
  getVacancyUrl,
  seoPages,
  seoPublicPaths,
  siteOrigin,
} from "../src/lib/seo.ts"
import { isPending } from "../src/lib/text.ts"

export type DiscoveryVacancy = {
  id: string
  title: string
  area: string
  shift: string
  location: string
  work_schedule: string
  work_days: string
  salary: string
  salary_period: "weekly" | "monthly" | null
  description: string
  deadline: string
}

const columns =
  "id,title,area,shift,location,work_schedule,work_days,salary,salary_period,description,deadline"

// Uses the public key on purpose: row-level security already limits it to published vacancies.
export async function listOpenVacancies(
  url: string | undefined,
  key: string | undefined
): Promise<DiscoveryVacancy[]> {
  if (!url || !key) return []
  const params = new URLSearchParams({
    select: columns,
    status: "eq.published",
    deleted_at: "is.null",
    deadline: `gte.${getBusinessDate()}`,
    order: "created_at.desc",
    limit: "500",
  })
  const response = await fetch(
    `${url.replace(/\/+$/, "")}/rest/v1/vacancies?${params}`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    }
  )
  if (!response.ok) throw new Error(`Supabase ${response.status}`)
  return (await response.json()) as DiscoveryVacancy[]
}

export type DiscoveryContact = {
  email: string
  phones: readonly RecruitmentPhone[]
}

const defaultContact: DiscoveryContact = {
  email: recruitmentEmail,
  phones: recruitmentPhones,
}

/** Contact edited in the admin settings page; the shipped defaults when missing or malformed. */
export async function getDiscoveryContact(
  url: string | undefined,
  key: string | undefined
): Promise<DiscoveryContact> {
  if (!url || !key) return defaultContact
  const response = await fetch(
    `${url.replace(/\/+$/, "")}/rest/v1/site_settings?key=eq.contact&select=value`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    }
  )
  if (!response.ok) return defaultContact
  const [row] = (await response.json()) as {
    value?: Partial<DiscoveryContact>
  }[]
  const value = row?.value
  return typeof value?.email === "string" && Array.isArray(value.phones)
    ? (value as DiscoveryContact)
    : defaultContact
}

export function renderSitemap(vacancies: DiscoveryVacancy[]) {
  const urls = [
    ...seoPublicPaths.map((path) => new URL(path, siteOrigin).href),
    ...vacancies.map((vacancy) => getVacancyUrl(vacancy.id)),
  ]
  // No synthetic lastmod dates: request time is not content modification time.
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((url) => `  <url><loc>${url.replace(/&/g, "&amp;")}</loc></url>`)
    .join("\n")}\n</urlset>\n`
}

function line(label: string, value: string) {
  return isPending(value) ? [] : [`- ${label}: ${value.trim()}`]
}

export function renderLlmsText(
  vacancies: DiscoveryVacancy[],
  contact: DiscoveryContact = defaultContact
) {
  const pages = seoPublicPaths.map(
    (path) =>
      `- [${seoPages[path]!.label}](${new URL(path, siteOrigin).href}): ${seoPages[path]!.description}`
  )
  const openings = vacancies.length
    ? vacancies.flatMap((vacancy) => [
        "",
        `### ${vacancy.title}`,
        ...line("Área", vacancy.area),
        ...line("Ubicación", vacancy.location),
        ...line("Turno", vacancy.shift),
        ...line("Horario", vacancy.work_schedule),
        ...line("Días laborales", vacancy.work_days),
        ...line(
          "Sueldo bruto",
          isPending(vacancy.salary)
            ? ""
            : `${vacancy.salary.trim()}${vacancy.salary_period ? (vacancy.salary_period === "weekly" ? " semanal" : " mensual") : ""}`
        ),
        ...line("Fecha límite", vacancy.deadline),
        ...line("Descripción", vacancy.description.replace(/\s+/g, " ")),
        `- Detalle: ${getVacancyUrl(vacancy.id)}`,
      ])
    : ["", "No hay vacantes publicadas en este momento."]
  return [
    "# ViñoPlastic Reclutamiento",
    "",
    `> ${seoPages["/"]!.description}`,
    "",
    "## Páginas",
    ...pages,
    "",
    "## Vacantes publicadas",
    ...openings,
    "",
    "## Contacto de Reclutamiento",
    `- Correo: ${contact.email}`,
    ...contact.phones.map(
      ({ number, whatsapp }) =>
        `- WhatsApp: ${number} (https://wa.me/${whatsapp})`
    ),
    `- Dirección: ${companyAddress.replace(/\n/g, ", ")}`,
    "",
  ].join("\n")
}

import { publicSiteRoutes, routes } from "./routes.ts"
import { companyLocation } from "./company-location.ts"
import { recruitmentEmail, recruitmentPhones } from "./recruitment-contact.ts"
import { isPending } from "./text.ts"

export const siteOrigin = "https://www.vinoplasticrys.lat"
export const socialImage = `${siteOrigin}/social-preview.png`

const companyPostalAddress = {
  "@type": "PostalAddress",
  streetAddress: `${companyLocation.street}, ${companyLocation.industrialPark}`,
  addressLocality: companyLocation.locality,
  addressRegion: companyLocation.state,
  postalCode: companyLocation.postalCode,
  addressCountry: "MX",
}

export type SeoPage = {
  title: string
  description: string
  heading: string
  label: string
  indexable: boolean
}

export const seoPages: Record<string, SeoPage> = {
  [routes.home]: {
    title: "Empleo en Querétaro · ViñoPlastic",
    description:
      "Conoce las vacantes de ViñoPlastic en Querétaro. Consulta sueldos, turnos y prestaciones, agenda tu entrevista y contacta a Reclutamiento.",
    heading: "Trabaja en ViñoPlastic",
    label: "Inicio",
    indexable: true,
  },
  [routes.vacancies]: {
    title: "Vacantes en Querétaro · ViñoPlastic",
    description:
      "Consulta las vacantes publicadas de ViñoPlastic: puestos, sueldo bruto, turnos, horarios y prestaciones. Pide información a nuestro equipo de Reclutamiento.",
    heading: "Vacantes disponibles",
    label: "Vacantes",
    indexable: true,
  },
  [routes.about]: {
    title: "Empresa · ViñoPlastic",
    description:
      "Conoce ViñoPlastic, sus procesos de inyección de plástico, servicios, productos y valores. Encuentra nuestra ubicación en el Parque Industrial Querétaro.",
    heading: "Conócenos",
    label: "Empresa",
    indexable: true,
  },
  [routes.contact]: {
    title: "Contacto · ViñoPlastic",
    description:
      "Contacta al Departamento de Reclutamiento de ViñoPlastic por WhatsApp o correo. Consulta nuestra dirección en el Parque Industrial Querétaro.",
    heading: "Contacto",
    label: "Contacto",
    indexable: true,
  },
  [routes.transport]: {
    title: "Transporte · ViñoPlastic",
    description:
      "Rutas de transporte para personal contratado de ViñoPlastic: paradas y horarios por turno en Querétaro y San José Iturbide.",
    heading: "Rutas de transporte",
    label: "Transporte",
    indexable: true,
  },
  [routes.interview]: {
    title: "Agendar entrevista · ViñoPlastic",
    description:
      "Agenda tu entrevista en ViñoPlastic, Parque Industrial Querétaro. Elige día y hora, recibe tu pase de entrada y consulta los documentos para tu contratación.",
    heading: "Agendar entrevista",
    label: "Agendar entrevista",
    indexable: true,
  },
  [routes.privacy]: {
    title: "Aviso de privacidad · ViñoPlastic",
    description:
      "Aviso de privacidad de ViñoPlastic para los datos personales de candidatos que agendan una entrevista.",
    heading: "Aviso de privacidad",
    label: "Aviso de privacidad",
    indexable: true,
  },
  [routes.appointments]: {
    title: "Citas · ViñoPlastic",
    description: "Citas de entrevista de ViñoPlastic para cuentas autorizadas.",
    heading: "Citas de entrevista",
    label: "Administración",
    indexable: false,
  },
  [routes.settings]: {
    title: "Configuración · ViñoPlastic",
    description:
      "Configuración del sitio de ViñoPlastic para cuentas autorizadas.",
    heading: "Configuración del sitio",
    label: "Administración",
    indexable: false,
  },
  [routes.auth]: {
    title: "Iniciar sesión · ViñoPlastic",
    description:
      "Acceso al panel de administración de ViñoPlastic para cuentas autorizadas.",
    heading: "Iniciar sesión",
    label: "Administración",
    indexable: false,
  },
  [routes.dashboard]: {
    title: "Gestión · ViñoPlastic",
    description: "Gestión de vacantes de ViñoPlastic para cuentas autorizadas.",
    heading: "Gestión de vacantes",
    label: "Administración",
    indexable: false,
  },
  [routes.analytics]: {
    title: "Visitas · ViñoPlastic",
    description:
      "Estadísticas del sitio de ViñoPlastic para cuentas autorizadas.",
    heading: "Visitas al sitio",
    label: "Estadísticas",
    indexable: false,
  },
}

export function getSeoPage(path: string, hasError = false): SeoPage {
  if (hasError)
    return {
      title: "Error · ViñoPlastic",
      description:
        "Vuelve a intentarlo para consultar la información de ViñoPlastic.",
      heading: "No pudimos abrir esta página",
      label: "Error",
      indexable: false,
    }
  return (
    seoPages[path] ?? {
      title: "Página no encontrada · ViñoPlastic",
      description:
        "La dirección que buscas no existe. Visita el inicio para consultar las vacantes de ViñoPlastic.",
      heading: "Página no encontrada",
      label: "Página no encontrada",
      indexable: false,
    }
  )
}

export function getSeoMeta(path: string, hasError = false) {
  const page = getSeoPage(path, hasError)
  const url = new URL(path, siteOrigin).href
  const meta: {
    attribute: "name" | "property"
    key: string
    content: string
  }[] = [
    { attribute: "name", key: "description", content: page.description },
    {
      attribute: "name",
      key: "robots",
      content: page.indexable
        ? "index, follow, max-image-preview:large"
        : "noindex, nofollow",
    },
  ]
  if (page.indexable) {
    meta.push(
      { attribute: "property", key: "og:type", content: "website" },
      {
        attribute: "property",
        key: "og:site_name",
        content: "ViñoPlastic Reclutamiento",
      },
      { attribute: "property", key: "og:locale", content: "es_MX" },
      { attribute: "property", key: "og:title", content: page.title },
      {
        attribute: "property",
        key: "og:description",
        content: page.description,
      },
      { attribute: "property", key: "og:url", content: url },
      { attribute: "property", key: "og:image", content: socialImage },
      { attribute: "property", key: "og:image:width", content: "1200" },
      { attribute: "property", key: "og:image:height", content: "630" },
      {
        attribute: "property",
        key: "og:image:alt",
        content: "ViñoPlastic: vacantes y reclutamiento en Querétaro",
      },
      {
        attribute: "name",
        key: "twitter:card",
        content: "summary_large_image",
      },
      { attribute: "name", key: "twitter:title", content: page.title },
      {
        attribute: "name",
        key: "twitter:description",
        content: page.description,
      },
      { attribute: "name", key: "twitter:image", content: socialImage },
      {
        attribute: "name",
        key: "twitter:image:alt",
        content: "ViñoPlastic: vacantes y reclutamiento en Querétaro",
      }
    )
  }
  return { page, meta, canonical: page.indexable ? url : null }
}

export function getStructuredData(path: string, hasError = false) {
  const page = getSeoPage(path, hasError)
  if (!page.indexable) return null
  const url = new URL(path, siteOrigin).href
  const organization = `${siteOrigin}/#organization`
  const website = `${siteOrigin}/#website`
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organization,
        name: "ViñoPlastic",
        description:
          "Empresa de inyección de plástico en el Parque Industrial Querétaro.",
        url: `${siteOrigin}/`,
        logo: `${siteOrigin}/icon-512.png`,
        email: recruitmentEmail,
        contactPoint: recruitmentPhones.map(({ whatsapp }) => ({
          "@type": "ContactPoint",
          contactType: "Reclutamiento",
          telephone: `+${whatsapp.slice(0, 2)}${whatsapp.slice(3)}`,
          email: recruitmentEmail,
          availableLanguage: "es",
        })),
        address: companyPostalAddress,
      },
      {
        "@type": "WebSite",
        "@id": website,
        url: `${siteOrigin}/`,
        name: "ViñoPlastic Reclutamiento",
        inLanguage: "es-MX",
        publisher: { "@id": organization },
      },
      {
        "@type":
          path === routes.vacancies
            ? "CollectionPage"
            : path === routes.about
              ? "AboutPage"
              : path === routes.contact
                ? "ContactPage"
                : "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: "es-MX",
        isPartOf: { "@id": website },
        about: { "@id": organization },
      },
    ],
  }
}

export const seoPublicPaths = publicSiteRoutes.filter(
  (path) => seoPages[path]?.indexable
)

// Google for Jobs only accepts its own employment type codes.
const employmentTypeCodes: Record<string, string> = {
  "Tiempo completo": "FULL_TIME",
}

export function getVacancyUrl(id: string) {
  return new URL(
    `${routes.vacancies}?vacancy=${encodeURIComponent(id)}`,
    siteOrigin
  ).href
}

export function parseSalaryRange(salary: string) {
  const values = (salary.match(/\d[\d,]*(?:\.\d+)?/g) ?? [])
    .map((value) => Number(value.replace(/,/g, "")))
    .filter((value) => value > 0)
  if (values.length === 0) return null
  return { min: Math.min(...values), max: Math.max(...values) }
}

export function getVacancyJobPostingData(vacancy: {
  id: string
  title: string
  description: string
  employmentType: string
  location: string
  area: string
  shift: string
  education: string
  experience: string
  requirements: string
  workSchedule: string
  workDays: string
  restDays: string
  salary: string
  salaryPeriod: "weekly" | "monthly" | null
  benefits: string
  deadline: string
  createdAt: string
}) {
  const details = [
    vacancy.description,
    ...(
      [
        ["Turno", vacancy.shift],
        ["Horario", vacancy.workSchedule],
        ["Días laborales", vacancy.workDays],
        ["Descanso", vacancy.restDays],
        ["Escolaridad", vacancy.education],
        ["Experiencia", vacancy.experience],
        ["Requisitos", vacancy.requirements],
        ["Prestaciones", vacancy.benefits],
      ] as const
    ).map(([label, value]) => (isPending(value) ? "" : `${label}: ${value}`)),
  ]
    .map((line) => line.trim())
    .filter(Boolean)
  const salary = vacancy.salaryPeriod ? parseSalaryRange(vacancy.salary) : null
  const employmentType = employmentTypeCodes[vacancy.employmentType]

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: vacancy.title,
    description: details.join("\n") || vacancy.title,
    identifier: {
      "@type": "PropertyValue",
      name: "ViñoPlastic",
      value: vacancy.id,
    },
    datePosted: vacancy.createdAt,
    // Mexico has no daylight saving time since 2022.
    validThrough: `${vacancy.deadline}T23:59:59-06:00`,
    ...(employmentType ? { employmentType } : {}),
    occupationalCategory: vacancy.area,
    url: getVacancyUrl(vacancy.id),
    directApply: false,
    hiringOrganization: {
      "@type": "Organization",
      name: "ViñoPlastic",
      sameAs: `${siteOrigin}/`,
      logo: `${siteOrigin}/icon-512.png`,
    },
    jobLocation: {
      "@type": "Place",
      address:
        vacancy.location === companyLocation.industrialPark
          ? companyPostalAddress
          : {
              "@type": "PostalAddress",
              addressLocality: vacancy.location,
              addressCountry: "MX",
            },
    },
    ...(salary
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "MXN",
            value: {
              "@type": "QuantitativeValue",
              ...(salary.min === salary.max
                ? { value: salary.min }
                : { minValue: salary.min, maxValue: salary.max }),
              unitText: vacancy.salaryPeriod === "weekly" ? "WEEK" : "MONTH",
            },
          },
        }
      : {}),
  }
}

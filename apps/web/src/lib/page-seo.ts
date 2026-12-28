import {
  getSeoMeta,
  getStructuredData,
  getVacancyJobPostingData,
  getVacancyUrl,
} from "./seo"

export function syncPageSeo(path: string, hasError = false) {
  const { page, meta, canonical } = getSeoMeta(path, hasError)
  document.title = page.title
  document.documentElement.lang = "es-MX"

  // Only manage this site's metadata. Remove stale social tags on private/error pages.
  document
    .querySelectorAll(
      "meta[data-site-seo], link[data-site-seo], script[data-site-seo]"
    )
    .forEach((element) => element.remove())
  document
    .querySelectorAll(
      'meta[name="description"], meta[name="robots"], link[rel="canonical"]'
    )
    .forEach((element) => element.remove())
  for (const { attribute, key, content } of meta) {
    const element = document.createElement("meta")
    element.setAttribute(attribute, key)
    element.content = content
    element.dataset.siteSeo = "true"
    document.head.append(element)
  }
  if (canonical) {
    const link = document.createElement("link")
    link.rel = "canonical"
    link.href = canonical
    link.dataset.siteSeo = "true"
    document.head.append(link)
  }
  const data = getStructuredData(path, hasError)
  if (data) {
    const script = document.createElement("script")
    script.type = "application/ld+json"
    script.dataset.siteSeo = "true"
    script.textContent = JSON.stringify(data)
    document.head.append(script)
  }
}

// An open vacancy is its own indexable page: Google ignores a JobPosting whose canonical points elsewhere.
export function syncVacancySeo(
  vacancy: Parameters<typeof getVacancyJobPostingData>[0]
) {
  const title = `${vacancy.title} · Vacantes · ViñoPlastic`
  const url = getVacancyUrl(vacancy.id)
  const description = `Vacante de ${vacancy.title} en ViñoPlastic, ${vacancy.location}. Consulta sueldo, horario y prestaciones, y contacta a Reclutamiento.`
  document.title = title
  const values: Record<string, string> = {
    'link[rel="canonical"]': url,
    'meta[name="description"]': description,
    'meta[property="og:url"]': url,
    'meta[property="og:title"]': title,
    'meta[property="og:description"]': description,
    'meta[name="twitter:title"]': title,
    'meta[name="twitter:description"]': description,
  }
  for (const [selector, value] of Object.entries(values)) {
    const element = document.querySelector(selector)
    if (element instanceof HTMLLinkElement) element.href = value
    else if (element instanceof HTMLMetaElement) element.content = value
  }
  const script = document.createElement("script")
  script.type = "application/ld+json"
  script.dataset.siteSeo = "true"
  script.textContent = JSON.stringify(getVacancyJobPostingData(vacancy))
  document.head.append(script)
}

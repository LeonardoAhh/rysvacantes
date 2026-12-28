export const routes = {
  home: "/",
  about: "/about",
  auth: "/auth",
  contact: "/contact",
  transport: "/transporte",
  vacancies: "/vacancies",
  dashboard: "/dashboard",
  analytics: "/analytics",
  appointments: "/citas",
  settings: "/configuracion",
  interview: "/agendar-entrevista",
  privacy: "/privacidad",
} as const

export const publicSiteRoutes: readonly string[] = [
  routes.home,
  routes.about,
  routes.contact,
  routes.transport,
  routes.vacancies,
  routes.interview,
  routes.privacy,
]

export const adminRoutes: readonly string[] = [
  routes.dashboard,
  routes.appointments,
  routes.analytics,
  routes.settings,
]

export const vacanciesListAnchorId = "vacancies-list-title"
export const vacancyQueryParam = "vacancy"
export const authReturnQueryParam = "next"

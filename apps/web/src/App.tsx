import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import type { ComponentType, ReactNode } from "react"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { AdminShellSkeleton } from "@/components/admin-shell-skeleton"
import { BrandSplash } from "@/components/brand-splash"
import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import { motionDistance, motionDuration, motionEase } from "@/lib/motion"
import {
  NavigationContext,
  type NavigateOptions,
} from "@/lib/navigation-context"
import { loadRoute, normalizePath } from "@/lib/route-loader"
import { syncPageSeo } from "@/lib/page-seo"
import { syncPwaMetadata } from "@/lib/pwa-metadata"
import { adminRoutes, publicSiteRoutes, routes } from "@/lib/routes"
import { getPublicInteraction } from "@/features/site-analytics/site-events"
import "./App.css"

const DashboardAccess = lazy(() =>
  import("@/features/auth/dashboard-access").then((module) => ({
    default: module.DashboardAccess,
  }))
)

type ActiveRoute = {
  path: string
  Page: ComponentType
  scrollTo?: string | number
}

function RouteStatusPage({ children }: { children: ReactNode }) {
  return (
    <div className="route-status-page">
      <a className="skip-link" href="#status-content">
        Saltar al contenido
      </a>
      <PublicHeader />
      <main
        className="not-found-page page-container"
        id="status-content"
        tabIndex={-1}
      >
        {children}
      </main>
      <PublicFooter />
    </div>
  )
}

function NotFoundPage() {
  return (
    <RouteStatusPage>
      <p className="not-found-code">404</p>
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe o fue movida.</p>
      <div className="route-status-actions">
        <a
          className={buttonVariants({ variant: "default" })}
          href={routes.vacancies}
        >
          Ver vacantes
        </a>
        <a
          className={buttonVariants({ variant: "brandOutline" })}
          href={routes.home}
        >
          Ir al inicio
        </a>
      </div>
    </RouteStatusPage>
  )
}

function RouteErrorPage() {
  return (
    <RouteStatusPage>
      <h1>No pudimos abrir esta página</h1>
      <p>Revisa tu conexión y vuelve a intentarlo.</p>
      <div className="route-status-actions">
        <Button
          onClick={() => window.location.reload()}
          size="lg"
          type="button"
        >
          Reintentar
        </Button>
        <a
          className={buttonVariants({ variant: "brandOutline" })}
          href={routes.vacancies}
        >
          Ver vacantes
        </a>
        <a className={buttonVariants({ variant: "link" })} href={routes.home}>
          Ir al inicio
        </a>
      </div>
    </RouteStatusPage>
  )
}

// The real header and bottom bar stay put while the page loads; only the content is a placeholder.
function InitialRouteSkeleton() {
  if (adminRoutes.includes(normalizePath(window.location.pathname)))
    return <AdminShellSkeleton />
  return (
    <div className="route-skeleton">
      <PublicHeader />
      <main className="page-main page-container">
        <div
          aria-label="Preparando la página"
          className="route-skeleton-content"
          role="status"
        >
          <Skeleton className="skeleton-line skeleton-text-xl w-2/3" />
          <Skeleton className="skeleton-line skeleton-text-base w-full" />
          <Skeleton className="skeleton-line skeleton-text-base w-3/4" />
          <Skeleton className="route-skeleton-panel" />
        </div>
      </main>
    </div>
  )
}

function getInternalUrl(anchor: HTMLAnchorElement) {
  if (anchor.target && anchor.target !== "_self") return null
  if (anchor.hasAttribute("download")) return null

  const url = new URL(anchor.href, window.location.href)
  return url.origin === window.location.origin &&
    url.protocol === window.location.protocol
    ? url
    : null
}

function RouteView({ route }: { route: ActiveRoute }) {
  useLayoutEffect(() => {
    if (route.scrollTo === undefined) return
    let focusTarget: HTMLElement | null =
      document.querySelector("main h1") ?? document.querySelector("main")

    if (typeof route.scrollTo === "number") {
      window.scrollTo({ top: route.scrollTo, behavior: "instant" })
    } else if (route.scrollTo === "top") {
      window.scrollTo({ top: 0, behavior: "instant" })
    } else {
      const target = document.getElementById(
        decodeURIComponent(route.scrollTo.slice(1))
      )
      target?.scrollIntoView()
      if (target) {
        focusTarget = target.querySelector("h1, h2, h3") ?? target
      }
    }

    if (focusTarget && document.activeElement?.matches(":focus-visible")) {
      if (!focusTarget.hasAttribute("tabindex")) focusTarget.tabIndex = -1
      focusTarget.focus({ preventScroll: true })
    }
  }, [route])

  return <route.Page />
}

export function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute | null>(null)
  const shouldReduceMotion = useReducedMotion()
  const requestId = useRef(0)
  const scrollPositions = useRef(new Map<string, number>())
  const currentUrl = useRef(window.location.href)

  useEffect(() => {
    if (activeRoute) {
      syncPageSeo(activeRoute.path, activeRoute.Page === RouteErrorPage)
      syncPwaMetadata(activeRoute.path)
    }
  }, [activeRoute])

  useEffect(() => {
    if (!activeRoute) return
    const path = activeRoute.path
    if (!publicSiteRoutes.includes(path)) return

    void import("@/features/site-analytics/site-analytics")
      .then(({ recordPublicPageView }) =>
        recordPublicPageView(path, activeRoute)
      )
      .catch(() => undefined)
  }, [activeRoute])

  const showRoute = useCallback(
    async (pathname: string, scrollTo?: string | number) => {
      const path = normalizePath(pathname)
      const request = ++requestId.current

      try {
        const Page = (await loadRoute(path)) ?? NotFoundPage
        if (request === requestId.current)
          setActiveRoute({ path, Page, scrollTo })
      } catch {
        if (request === requestId.current) {
          setActiveRoute({ path, Page: RouteErrorPage, scrollTo })
        }
      }
    },
    []
  )

  const navigate = useCallback(
    (to: string, options?: NavigateOptions) => {
      const url = new URL(to, window.location.href)
      const path = normalizePath(url.pathname)
      const currentPath = normalizePath(window.location.pathname)

      if (path === currentPath && url.search === window.location.search) {
        window.scrollTo({ top: 0, behavior: "instant" })
        return
      }

      scrollPositions.current.set(currentUrl.current, window.scrollY)
      if (options?.replace) {
        window.history.replaceState({}, "", url)
      } else {
        window.history.pushState({}, "", url)
      }
      currentUrl.current = window.location.href
      void showRoute(path, url.hash || "top")
    },
    [showRoute]
  )

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = "manual"
    const initialPath = normalizePath(window.location.pathname)
    const initialRequest = ++requestId.current
    void loadRoute(initialPath)
      .then((Page) => {
        if (initialRequest === requestId.current) {
          setActiveRoute({ path: initialPath, Page: Page ?? NotFoundPage })
        }
      })
      .catch(() => {
        if (initialRequest === requestId.current) {
          setActiveRoute({ path: initialPath, Page: RouteErrorPage })
        }
      })

    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return

      const anchor = event.target.closest("a[href]")
      if (!(anchor instanceof HTMLAnchorElement)) return
      const url = getInternalUrl(anchor)
      if (!url) return

      const path = normalizePath(url.pathname)
      const currentPath = normalizePath(window.location.pathname)
      if (path === currentPath && url.hash) return

      event.preventDefault()
      navigate(url.href)
    }

    function onWarmRoute(event: Event) {
      if (!(event.target instanceof Element)) return
      const anchor = event.target.closest("a[href]")
      if (!(anchor instanceof HTMLAnchorElement)) return
      const url = getInternalUrl(anchor)
      if (url) void loadRoute(url.pathname).catch(() => undefined)
    }

    function onPopState() {
      const previousUrl = new URL(currentUrl.current, window.location.href)
      const nextPath = normalizePath(window.location.pathname)
      scrollPositions.current.set(currentUrl.current, window.scrollY)
      currentUrl.current = window.location.href

      // Keep same-path query/hash transitions inside the active page (e.g. ?vacancy=).
      if (normalizePath(previousUrl.pathname) === nextPath) return

      const savedPosition = scrollPositions.current.get(currentUrl.current)
      void showRoute(nextPath, savedPosition ?? (window.location.hash || "top"))
    }

    function onInteraction(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const interaction = getPublicInteraction(event)
      if (interaction) {
        void import("@/features/site-analytics/site-analytics")
          .then(({ recordPublicEvent }) =>
            recordPublicEvent(interaction.name, interaction.path)
          )
          .catch(() => undefined)
      }
    }

    document.addEventListener("click", onInteraction, true)
    document.addEventListener("click", onClick)
    document.addEventListener("pointerdown", onWarmRoute)
    document.addEventListener("focusin", onWarmRoute)
    window.addEventListener("popstate", onPopState)
    return () => {
      window.history.scrollRestoration = previousRestoration
      document.removeEventListener("click", onInteraction, true)
      document.removeEventListener("click", onClick)
      document.removeEventListener("pointerdown", onWarmRoute)
      document.removeEventListener("focusin", onWarmRoute)
      window.removeEventListener("popstate", onPopState)
    }
  }, [navigate, showRoute])

  return (
    <NavigationContext.Provider value={navigate}>
      <BrandSplash />
      <AnimatePresence initial={false} mode="wait">
        {activeRoute ? (
          // Entry is the CSS page-enter (motion.css); motion only fades the old page out.
          <motion.div
            className={shouldReduceMotion ? undefined : "page-enter"}
            data-return={
              typeof activeRoute.scrollTo === "number" ? true : undefined
            }
            exit={
              shouldReduceMotion
                ? undefined
                : {
                    opacity: 0,
                    y: -motionDistance.sm,
                    transition: {
                      duration: motionDuration.instant,
                      ease: motionEase.standard,
                    },
                  }
            }
            initial={false}
            key={activeRoute.path}
          >
            {adminRoutes.includes(activeRoute.path) ? (
              <Suspense fallback={<AdminShellSkeleton />}>
                <DashboardAccess>
                  <RouteView route={activeRoute} />
                </DashboardAccess>
              </Suspense>
            ) : (
              <RouteView route={activeRoute} />
            )}
          </motion.div>
        ) : (
          <InitialRouteSkeleton key="initial-skeleton" />
        )}
      </AnimatePresence>
    </NavigationContext.Provider>
  )
}

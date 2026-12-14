import { useRef, useState } from "react"
import { AlertCircle, BriefcaseBusiness, Plus } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { ErrorState } from "@/components/error-state"
import { useAdminDataCache } from "@/features/auth/admin-data-cache"
import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
import { routes } from "@/lib/routes"
import type { Vacancy, VacancyFormValues } from "./vacancy-types"
import {
  createVacancy,
  setVacancyArchived,
  updateVacancy,
  vacancyPageSize,
} from "./vacancy-repository"
import { useDebouncedValue, useVacancyPage } from "./use-vacancy-page"
import { LegacyVacancyImport } from "./legacy-vacancy-import"
import { VacancyListSkeleton } from "./vacancy-list-skeleton"
import { VacancyPagination } from "./vacancy-pagination"
import { VacancyFormDialog } from "./vacancy-form-dialog"
import { VacancyCard } from "./vacancy-card"
import { VacancyConflictError } from "./vacancy-conflict"
import {
  DashboardFilters,
  matchesDashboardFilter,
  type StatusFilter,
} from "./dashboard-filters"
import { DashboardIntro } from "./dashboard-intro"
import { DashboardArchiveDialog } from "./dashboard-archive-dialog"
import "./dashboard.css"

type FormSession = { open: boolean; key: number; vacancy: Vacancy | null }

export function DashboardPage() {
  const reducedMotion = useReducedMotion()
  const cache = useAdminDataCache()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [page, setPage] = useState(0)
  const [mutationError, setMutationError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [formSession, setFormSession] = useState<FormSession>({
    open: false,
    key: 0,
    vacancy: null,
  })
  const [vacancyToDelete, setVacancyToDelete] = useState<Vacancy | null>(null)
  const listHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const debouncedSearch = useDebouncedValue(search)

  const listing = useVacancyPage({
    scope: "editor",
    page,
    search: debouncedSearch,
    status:
      statusFilter === "all" || statusFilter === "archived"
        ? undefined
        : statusFilter,
    archived: statusFilter === "archived",
    enabled: search === debouncedSearch,
  })

  const loading = listing.loading || search !== debouncedSearch
  const showListSkeleton = loading && listing.vacancies.length === 0
  const editingEnabled = !busy && !listing.error
  const hasFilters = Boolean(search.trim()) || statusFilter !== "all"
  const swapMotion = reducedMotion
    ? { initial: false as const, transition: instantTransition }
    : {
        initial: { opacity: 0, y: motionDistance.sm },
        exit: { opacity: 0, y: -motionDistance.sm },
        transition: {
          duration: motionDuration.fast,
          ease: motionEase.standard,
        },
      }
  const listingStateKey = listing.error
    ? "error"
    : showListSkeleton
      ? "loading"
      : listing.vacancies.length > 0
        ? `list-${page}`
        : "empty"

  function refreshData() {
    cache?.invalidate("vacancies:")
    listing.reload()
  }

  function openVacancyForm(vacancy: Vacancy | null) {
    setFormSession((current) => ({
      open: true,
      key: current.key + 1,
      vacancy,
    }))
  }

  function handlePageChange(nextPage: number) {
    const triggeredByKeyboard =
      document.activeElement?.matches(":focus-visible") ?? false
    setPage(nextPage)
    const heading = listHeadingRef.current
    if (heading) {
      heading.scrollIntoView({ behavior: "instant", block: "start" })
      if (triggeredByKeyboard) heading.focus({ preventScroll: true })
    }
  }

  function clearFilters() {
    setSearch("")
    setStatusFilter("all")
    setPage(0)
  }

  function removeFromCurrentPage(vacancyId: string) {
    if (page > 0 && listing.vacancies.length === 1) {
      cache?.invalidate("vacancies:")
      setPage(page - 1)
      return
    }
    const nextTotal = Math.max(0, listing.total - 1)
    const remainingOnPage = listing.vacancies.length - 1
    listing.mutatePage((current) => ({
      vacancies: current.vacancies.filter((item) => item.id !== vacancyId),
      total: Math.max(0, current.total - 1),
    }))
    if (nextTotal > remainingOnPage) listing.refreshSilently()
  }

  async function handleSave(values: VacancyFormValues, requestId: string) {
    setBusy(true)
    setMutationError(null)
    try {
      const editing = formSession.vacancy
      const saved = editing
        ? await updateVacancy(editing.id, editing.version, values)
        : await createVacancy(values, requestId)

      setFormSession((current) => ({ ...current, open: false }))
      const matches = matchesDashboardFilter(
        saved,
        debouncedSearch,
        statusFilter
      )

      if (editing) {
        if (matches) {
          listing.mutatePage((current) => ({
            ...current,
            vacancies: current.vacancies.map((item) =>
              item.id === saved.id ? saved : item
            ),
          }))
        } else {
          removeFromCurrentPage(saved.id)
        }
      } else if (!matches) {
        listing.mutatePage((current) => current)
      } else if (page === 0) {
        listing.mutatePage((current) => ({
          vacancies: [
            saved,
            ...current.vacancies.filter((item) => item.id !== saved.id),
          ].slice(0, vacancyPageSize),
          total: current.total + 1,
        }))
      } else {
        cache?.invalidate("vacancies:")
        setPage(0)
      }
    } catch (error) {
      if (error instanceof VacancyConflictError) refreshData()
      throw error
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!vacancyToDelete || busy) return
    const target = vacancyToDelete
    setBusy(true)
    setMutationError(null)
    try {
      await setVacancyArchived(target.id, target.version, !target.deletedAt)
      setVacancyToDelete(null)
      removeFromCurrentPage(target.id)
    } catch (cause) {
      if (cause instanceof VacancyConflictError) refreshData()
      setMutationError(
        cause instanceof Error
          ? cause.message
          : "No se pudo archivar o restaurar la vacante."
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="dashboard-page">
      <a className="skip-link" href="#dashboard-content">
        Saltar al contenido
      </a>

      <div className="admin-layout">
        <AdminSidebar activePath={routes.dashboard} />
        <main
          className="dashboard-content admin-content"
          id="dashboard-content"
          tabIndex={-1}
        >
          <DashboardIntro
            editingEnabled={editingEnabled}
            onCreate={() => openVacancyForm(null)}
          />

          <LegacyVacancyImport onImported={refreshData} />

          <section
            aria-busy={loading}
            aria-labelledby="dashboard-vacancies-title"
            className="dashboard-listing"
          >
            <div className="dashboard-listing-heading">
              <div className="dashboard-listing-title">
                <h2
                  id="dashboard-vacancies-title"
                  ref={listHeadingRef}
                  tabIndex={-1}
                >
                  Vacantes
                </h2>
                {!listing.error && (
                  <div
                    aria-live="polite"
                    className="dashboard-listing-count tabular-nums"
                  >
                    {showListSkeleton ? (
                      <Skeleton className="dashboard-count-skeleton" />
                    ) : (
                      <AnimatePresence initial={false} mode="wait">
                        <motion.span
                          animate={{ opacity: 1, y: 0 }}
                          key={listing.total}
                          style={{ display: "inline-block" }}
                          {...swapMotion}
                        >
                          {listing.total}{" "}
                          {listing.total === 1 ? "resultado" : "resultados"}
                        </motion.span>
                      </AnimatePresence>
                    )}
                  </div>
                )}
              </div>

              <DashboardFilters
                onSearchChange={(value) => {
                  setSearch(value)
                  setPage(0)
                }}
                onStatusChange={(value) => {
                  setStatusFilter(value)
                  setPage(0)
                }}
                search={search}
                statusFilter={statusFilter}
              />
            </div>

            <AnimatePresence initial={false}>
              {mutationError && !listing.error && (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="dashboard-storage-error"
                  role="alert"
                  {...swapMotion}
                >
                  <AlertCircle aria-hidden="true" />
                  <span>{mutationError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence initial={false} mode="wait">
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                key={listingStateKey}
                {...swapMotion}
              >
                {listing.error ? (
                  <ErrorState
                    message={listing.error}
                    onRetry={listing.reload}
                  />
                ) : showListSkeleton ? (
                  <VacancyListSkeleton
                    className="vacancy-list"
                    variant="dashboard"
                  />
                ) : listing.vacancies.length > 0 ? (
                  <ul
                    className="vacancy-list"
                    data-busy={loading ? "" : undefined}
                    inert={loading}
                  >
                    {listing.vacancies.map((vacancy, index) => (
                      <VacancyCard
                        editingEnabled={editingEnabled}
                        index={index}
                        key={vacancy.id}
                        onDelete={setVacancyToDelete}
                        onEdit={openVacancyForm}
                        vacancy={vacancy}
                      />
                    ))}
                  </ul>
                ) : (
                  <Empty className="dashboard-empty-state">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <BriefcaseBusiness aria-hidden="true" />
                      </EmptyMedia>
                      <EmptyTitle>
                        {hasFilters
                          ? "No encontramos vacantes con esos filtros"
                          : "Aún no hay vacantes"}
                      </EmptyTitle>
                      <EmptyDescription>
                        {hasFilters
                          ? "Prueba con otra búsqueda, cambia el estado o limpia los filtros."
                          : "Crea una vacante para empezar a organizar tus oportunidades."}
                      </EmptyDescription>
                    </EmptyHeader>
                    {hasFilters ? (
                      <Button onClick={clearFilters} size="lg" type="button" variant="outline">
                        Limpiar filtros
                      </Button>
                    ) : (
                      <Button
                        disabled={!editingEnabled}
                        onClick={() => openVacancyForm(null)}
                        size="lg"
                        type="button"
                        variant="outline"
                      >
                        <Plus aria-hidden="true" />
                        Crear vacante
                      </Button>
                    )}
                  </Empty>
                )}
              </motion.div>
            </AnimatePresence>

            {!showListSkeleton && !listing.error && (
              <VacancyPagination
                busy={loading}
                onPageChange={handlePageChange}
                page={page}
                total={listing.total}
              />
            )}
          </section>
        </main>
      </div>

      <VacancyFormDialog
        key={formSession.key}
        onClose={() => setFormSession((current) => ({ ...current, open: false }))}
        onSave={handleSave}
        open={formSession.open}
        vacancy={formSession.vacancy}
      />

      <DashboardArchiveDialog
        busy={busy}
        editingEnabled={editingEnabled}
        onClose={() => setVacancyToDelete(null)}
        onConfirm={() => void handleDelete()}
        vacancy={vacancyToDelete}
      />
    </div>
  )
}

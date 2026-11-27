import { useCallback, useEffect, useState } from "react"
import { AlertCircle, BriefcaseBusiness, Plus } from "lucide-react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { useAdminDataCache } from "@/features/auth/admin-data-cache"
import { Button } from "@workspace/ui/components/button"
import { PageBackground } from "@workspace/ui/components/page-background"
import { SearchInput } from "@workspace/ui/components/search-input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { routes } from "@/lib/routes"
import {
  isVacancyStatus,
  vacancyStatusLabels,
  vacancyStatuses,
  type Vacancy,
  type VacancyFormValues,
  type VacancyStatus,
} from "./vacancy-types"
import {
  createVacancy,
  getVacancyCounts,
  setVacancyArchived,
  updateVacancy,
} from "./vacancy-repository"
import { useDebouncedValue, useVacancyPage } from "./use-vacancy-page"
import { LegacyVacancyImport } from "./legacy-vacancy-import"
import { VacancyListSkeleton } from "./vacancy-list-skeleton"
import { VacancyPagination } from "./vacancy-pagination"
import { VacancyFormDialog } from "./vacancy-form-dialog"
import { VacancyCard } from "./vacancy-card"
import { VacancyConflictError } from "./vacancy-conflict"
import { DashboardIntro } from "./dashboard-intro"
import { DashboardSummary, type VacancyCounts } from "./dashboard-summary"
import { DashboardArchiveDialog } from "./dashboard-archive-dialog"
import "./dashboard.css"

type StatusFilter = "all" | "archived" | VacancyStatus

export function DashboardPage() {
  const cache = useAdminDataCache()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [page, setPage] = useState(0)
  const [counts, setCounts] = useState<VacancyCounts | null>(
    () => cache?.get<VacancyCounts>("vacancies:counts") ?? null
  )
  const [countsError, setCountsError] = useState<string | null>(null)
  const [mutationError, setMutationError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null)
  const [vacancyToDelete, setVacancyToDelete] = useState<Vacancy | null>(null)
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
  const editingEnabled = !busy && !listing.error
  const hasFilters = Boolean(search.trim()) || statusFilter !== "all"

  const refreshCounts = useCallback(async () => {
    try {
      const result = await getVacancyCounts()
      cache?.set("vacancies:counts", result)
      setCounts(result)
      setCountsError(null)
    } catch (cause) {
      setCountsError(
        cause instanceof Error
          ? cause.message
          : "No se pudo consultar el resumen."
      )
    }
  }, [cache])

  useEffect(() => {
    if (cache?.get<VacancyCounts>("vacancies:counts")) return
    const timer = window.setTimeout(() => void refreshCounts(), 0)
    return () => window.clearTimeout(timer)
  }, [cache, refreshCounts])

  function refreshData() {
    cache?.invalidate("vacancies:")
    listing.reload()
    void refreshCounts()
  }

  function clearFilters() {
    setSearch("")
    setStatusFilter("all")
    setPage(0)
  }

  async function handleSave(values: VacancyFormValues, requestId: string) {
    setBusy(true)
    setMutationError(null)
    try {
      if (selectedVacancy) {
        await updateVacancy(selectedVacancy.id, selectedVacancy.version, values)
      } else {
        await createVacancy(values, requestId)
      }
      setFormOpen(false)
      setPage(0)
      refreshData()
    } catch (error) {
      if (error instanceof VacancyConflictError) refreshData()
      throw error
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!vacancyToDelete || busy) return
    setBusy(true)
    setMutationError(null)
    try {
      await setVacancyArchived(
        vacancyToDelete.id,
        vacancyToDelete.version,
        !vacancyToDelete.deletedAt
      )
      setVacancyToDelete(null)
      cache?.invalidate("vacancies:")
      if (page > 0 && listing.vacancies.length === 1) setPage(page - 1)
      else listing.reload()
      void refreshCounts()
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
      <PageBackground />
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
            onCreate={() => {
              setSelectedVacancy(null)
              setFormOpen(true)
            }}
          />

          <DashboardSummary
            counts={counts}
            error={countsError}
            onRetry={() => void refreshCounts()}
          />

          <LegacyVacancyImport onImported={refreshData} />

          <section
            aria-busy={loading}
            aria-label="Listado de vacantes"
            className="dashboard-listing"
          >
            <div className="dashboard-listing-heading">
              <div className="dashboard-listing-title">
                <h2>Vacantes</h2>
                <div
                  aria-live="polite"
                  className="dashboard-listing-count tabular-nums"
                >
                  {loading && listing.vacancies.length === 0 ? (
                    <Skeleton className="dashboard-count-skeleton" />
                  ) : (
                    `${listing.total} ${listing.total === 1 ? "resultado" : "resultados"}`
                  )}
                </div>
              </div>

              <div className="dashboard-filters">
                <div className="dashboard-field">
                  <label className="dashboard-field-label" htmlFor="dashboard-search">
                    Buscar vacante
                  </label>
                  <SearchInput
                    id="dashboard-search"
                    onChange={(event) => {
                      setSearch(event.target.value)
                      setPage(0)
                    }}
                    onClear={() => {
                      setSearch("")
                      setPage(0)
                    }}
                    placeholder="Título, área o ubicación"
                    value={search}
                  />
                </div>

                <div className="dashboard-field dashboard-status-filter">
                  <label className="dashboard-field-label" htmlFor="dashboard-status">
                    Estado
                  </label>
                  <Select
                    onValueChange={(value) => {
                      if (
                        typeof value === "string" &&
                        (value === "all" ||
                          value === "archived" ||
                          isVacancyStatus(value))
                      ) {
                        setStatusFilter(value)
                        setPage(0)
                      }
                    }}
                    value={statusFilter}
                  >
                    <SelectTrigger
                      aria-label="Filtrar por estado"
                      id="dashboard-status"
                    >
                      <SelectValue>
                        {statusFilter === "all"
                          ? "Todos"
                          : statusFilter === "archived"
                            ? "Archivadas"
                            : vacancyStatusLabels[statusFilter]}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Estados</SelectLabel>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="archived">Archivadas</SelectItem>
                        {vacancyStatuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {vacancyStatusLabels[status]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {(listing.error || mutationError) && (
              <div className="dashboard-storage-error" role="alert">
                <AlertCircle aria-hidden="true" />
                <span>{listing.error ?? mutationError}</span>
                {listing.error && (
                  <Button
                    onClick={listing.reload}
                    size="lg"
                    type="button"
                    variant="outline"
                  >
                    Reintentar
                  </Button>
                )}
              </div>
            )}

            {loading && listing.vacancies.length === 0 ? (
              <VacancyListSkeleton className="vacancy-list" variant="dashboard" />
            ) : listing.error ? null : listing.vacancies.length > 0 ? (
              <>
                <ul className="vacancy-list" inert={loading}>
                  {listing.vacancies.map((vacancy) => (
                    <VacancyCard
                      editingEnabled={editingEnabled}
                      key={vacancy.id}
                      onDelete={setVacancyToDelete}
                      onEdit={(item) => {
                        setSelectedVacancy(item)
                        setFormOpen(true)
                      }}
                      vacancy={vacancy}
                    />
                  ))}
                </ul>
                <VacancyPagination
                  busy={loading}
                  onPageChange={setPage}
                  page={page}
                  total={listing.total}
                />
              </>
            ) : (
              <div className="dashboard-empty-state" role="status">
                <BriefcaseBusiness aria-hidden="true" />
                <h3>
                  {hasFilters
                    ? "No encontramos vacantes con esos filtros"
                    : "Aún no hay vacantes"}
                </h3>
                <p>
                  {hasFilters
                    ? "Prueba con otra búsqueda, cambia el estado o limpia los filtros."
                    : "Crea una vacante para empezar a organizar tus oportunidades."}
                </p>
                {hasFilters ? (
                  <Button
                    onClick={clearFilters}
                    size="lg"
                    type="button"
                    variant="outline"
                  >
                    Limpiar filtros
                  </Button>
                ) : (
                  <Button
                    disabled={!editingEnabled}
                    onClick={() => {
                      setSelectedVacancy(null)
                      setFormOpen(true)
                    }}
                    size="lg"
                    type="button"
                    variant="outline"
                  >
                    <Plus aria-hidden="true" />
                    Crear vacante
                  </Button>
                )}
              </div>
            )}
          </section>
        </main>
      </div>

      {formOpen && (
        <VacancyFormDialog
          key={selectedVacancy?.id ?? "new-vacancy"}
          onClose={() => setFormOpen(false)}
          onSave={handleSave}
          vacancy={selectedVacancy}
        />
      )}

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

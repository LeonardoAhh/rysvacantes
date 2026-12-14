import { SearchInput } from "@workspace/ui/components/search-input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { normalizeText } from "@/lib/text"
import { vacancySearchMaxLength } from "./public-vacancy-api"
import {
  isVacancyStatus,
  vacancyStatusLabels,
  vacancyStatuses,
  type Vacancy,
  type VacancyStatus,
} from "./vacancy-types"

export type StatusFilter = "all" | "archived" | VacancyStatus

export function matchesDashboardFilter(
  vacancy: Vacancy,
  search: string,
  statusFilter: StatusFilter
) {
  const isArchived = Boolean(vacancy.deletedAt)
  if (statusFilter === "archived") {
    if (!isArchived) return false
  } else {
    if (isArchived) return false
    if (statusFilter !== "all" && vacancy.status !== statusFilter) return false
  }

  const normalizedQuery = normalizeText(search)
  if (!normalizedQuery) return true
  return normalizeText(
    `${vacancy.title} ${vacancy.area} ${vacancy.location} ${vacancy.shift}`
  ).includes(normalizedQuery)
}

type DashboardFiltersProps = {
  search: string
  statusFilter: StatusFilter
  onSearchChange: (value: string) => void
  onStatusChange: (value: StatusFilter) => void
}

export function DashboardFilters({
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
}: DashboardFiltersProps) {
  return (
    <div className="dashboard-filters">
      <div className="dashboard-field">
        <label className="dashboard-field-label" htmlFor="dashboard-search">
          Buscar vacante
        </label>
        <SearchInput
          id="dashboard-search"
          maxLength={vacancySearchMaxLength}
          onChange={(event) => onSearchChange(event.target.value)}
          onClear={() => onSearchChange("")}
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
              onStatusChange(value)
            }
          }}
          value={statusFilter}
        >
          <SelectTrigger id="dashboard-status">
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
  )
}

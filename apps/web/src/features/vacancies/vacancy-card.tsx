import {
  Archive,
  CalendarDays,
  Ellipsis,
  MapPin,
  Pencil,
  RotateCcw,
} from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { getBusinessDate } from "@/lib/business-date"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  hasCompleteVacancyDetails,
  vacancyStatusLabels,
  type Vacancy,
} from "./vacancy-types"
import "./vacancy-card.css"

type VacancyCardProps = {
  vacancy: Vacancy
  editingEnabled: boolean
  onEdit: (vacancy: Vacancy) => void
  onDelete: (vacancy: Vacancy) => void
}

function formatDeadline(deadline: string) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" }).format(
    new Date(`${deadline}T00:00:00`)
  )
}

export function VacancyCard({
  vacancy,
  editingEnabled,
  onEdit,
  onDelete,
}: VacancyCardProps) {
  const isExpired =
    !vacancy.deletedAt &&
    vacancy.status === "published" &&
    vacancy.deadline < getBusinessDate()
  const statusVariant =
    vacancy.deletedAt || isExpired
      ? "secondary"
      : vacancy.status === "published"
        ? "success"
        : vacancy.status === "draft"
          ? "warning"
          : vacancy.status === "filled"
            ? "brand"
            : "secondary"
  const statusLabel = vacancy.deletedAt
    ? "Archivada"
    : isExpired
      ? "Vencida"
      : vacancyStatusLabels[vacancy.status]

  return (
    <li className="vacancy-card">
      <div className="vacancy-card-main">
        <div className="vacancy-card-title">
          <h3>{vacancy.title}</h3>
          {vacancy.isDemo && <Badge variant="secondary">Ejemplo</Badge>}
          {!hasCompleteVacancyDetails(vacancy) && (
            <Badge variant="warning">Datos pendientes</Badge>
          )}
        </div>
        <div className="vacancy-card-context">
          <p className="vacancy-area">{vacancy.area}</p>
          {vacancy.shift.trim() && (
            <span className="vacancy-shift">{vacancy.shift}</span>
          )}
        </div>
        <div className="vacancy-card-meta">
          <span>
            <MapPin aria-hidden="true" />
            {vacancy.location}
          </span>
          <span>{vacancy.modality}</span>
          <span>{vacancy.employmentType}</span>
        </div>
      </div>

      <div className="vacancy-card-status">
        <Badge variant={statusVariant}>{statusLabel}</Badge>
        <span className="vacancy-deadline tabular-nums">
          <CalendarDays aria-hidden="true" />
          Límite: {formatDeadline(vacancy.deadline)}
        </span>
      </div>

      <div className="vacancy-card-actions">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                aria-label={`Acciones para ${vacancy.title}`}
                disabled={!editingEnabled}
                size="icon-lg"
                type="button"
                variant="ghost"
              />
            }
          >
            <Ellipsis aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="top">
            {!vacancy.deletedAt && (
              <DropdownMenuItem
                className="min-h-12"
                onClick={() => onEdit(vacancy)}
              >
                <Pencil aria-hidden="true" />
                Editar
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              className="min-h-12"
              onClick={() => onDelete(vacancy)}
              variant={vacancy.deletedAt ? "default" : "destructive"}
            >
              {vacancy.deletedAt ? (
                <RotateCcw aria-hidden="true" />
              ) : (
                <Archive aria-hidden="true" />
              )}
              {vacancy.deletedAt ? "Restaurar" : "Archivar"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  )
}

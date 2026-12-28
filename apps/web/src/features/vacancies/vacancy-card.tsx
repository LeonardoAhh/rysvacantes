import {
  Archive,
  CircleCheck,
  CirclePause,
  Copy,
  Ellipsis,
  Eye,
  MapPin,
  Pencil,
  RotateCcw,
} from "lucide-react"
import type { CSSProperties } from "react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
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
  type VacancyStatus,
} from "./vacancy-types"
import "./vacancy-card.css"

const statusActions: Record<VacancyStatus, readonly VacancyStatus[]> = {
  draft: ["published"],
  published: ["paused", "filled"],
  paused: ["published", "filled"],
  filled: ["published"],
}

const statusActionCopy = {
  draft: { label: "Pasar a borrador", Icon: Pencil },
  published: { label: "Publicar", Icon: Eye },
  paused: { label: "Pausar", Icon: CirclePause },
  filled: { label: "Marcar como cubierta", Icon: CircleCheck },
} satisfies Record<VacancyStatus, { label: string; Icon: typeof Eye }>

type VacancyCardProps = {
  vacancy: Vacancy
  index: number
  editingEnabled: boolean
  onEdit: (vacancy: Vacancy) => void
  onDuplicate: (vacancy: Vacancy) => void
  onStatusChange: (vacancy: Vacancy, status: VacancyStatus) => void
  onDelete: (vacancy: Vacancy) => void
}

export function VacancyCard({
  vacancy,
  index,
  editingEnabled,
  onEdit,
  onDuplicate,
  onStatusChange,
  onDelete,
}: VacancyCardProps) {
  const statusVariant = vacancy.deletedAt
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
    : vacancyStatusLabels[vacancy.status]

  return (
    <li
      className="surface-card vacancy-card"
      style={{ "--card-order": index } as CSSProperties}
    >
      <div className="vacancy-card-main">
        <div className="vacancy-card-title">
          <h3>{vacancy.title}</h3>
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
              <>
                <DropdownMenuItem onClick={() => onEdit(vacancy)}>
                  <Pencil aria-hidden="true" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDuplicate(vacancy)}>
                  <Copy aria-hidden="true" />
                  Duplicar
                </DropdownMenuItem>
                {statusActions[vacancy.status].map((status) => {
                  const { label, Icon } = statusActionCopy[status]
                  return (
                    <DropdownMenuItem
                      key={status}
                      onClick={() => onStatusChange(vacancy, status)}
                    >
                      <Icon aria-hidden="true" />
                      {label}
                    </DropdownMenuItem>
                  )
                })}
              </>
            )}
            <DropdownMenuItem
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

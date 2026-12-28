import { BriefcaseBusiness, Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"

export function DashboardEmptyState({
  hasFilters,
  editingEnabled,
  onClearFilters,
  onCreate,
}: {
  hasFilters: boolean
  editingEnabled: boolean
  onClearFilters: () => void
  onCreate: () => void
}) {
  return (
    <Empty>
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
        <Button
          onClick={onClearFilters}
          size="lg"
          type="button"
          variant="outline"
        >
          Limpiar filtros
        </Button>
      ) : (
        <Button
          disabled={!editingEnabled}
          onClick={onCreate}
          size="lg"
          type="button"
          variant="outline"
        >
          <Plus aria-hidden="true" />
          Crear vacante
        </Button>
      )}
    </Empty>
  )
}

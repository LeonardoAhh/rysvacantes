import { Button } from "@workspace/ui/components/button"
import { publicVacancyPageSize } from "./public-vacancy-api"
import "./vacancy-pagination.css"

type VacancyPaginationProps = {
  page: number
  total: number
  onPageChange: (page: number) => void
  busy?: boolean
}

export function VacancyPagination({
  page,
  total,
  onPageChange,
  busy = false,
}: VacancyPaginationProps) {
  const pages = Math.ceil(total / publicVacancyPageSize)
  if (pages <= 1) return null

  return (
    <nav
      aria-label="Páginas de vacantes"
      className="vacancy-pagination"
      data-busy={busy || undefined}
      inert={busy}
    >
      <Button
        disabled={busy || page === 0}
        onClick={() => onPageChange(page - 1)}
        size="lg"
        type="button"
        variant="outline"
      >
        Anterior
      </Button>
      <span aria-live="polite" className="tabular-nums">
        Página {page + 1} de {pages}
      </span>
      <Button
        disabled={busy || page >= pages - 1}
        onClick={() => onPageChange(page + 1)}
        size="lg"
        type="button"
        variant="outline"
      >
        Siguiente
      </Button>
    </nav>
  )
}

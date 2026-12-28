import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import type { Vacancy } from "./vacancy-types"

export function DashboardArchiveDialog({
  vacancy,
  busy,
  editingEnabled,
  onClose,
  onConfirm,
}: {
  vacancy: Vacancy | null
  busy: boolean
  editingEnabled: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  const isArchived = Boolean(vacancy?.deletedAt)

  return (
    <AlertDialog
      onOpenChange={(open) => {
        if (!open && !busy) onClose()
      }}
      open={vacancy !== null}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isArchived
              ? "¿Restaurar esta vacante?"
              : "¿Archivar esta vacante?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {vacancy
              ? isArchived
                ? `«${vacancy.title}» volverá a Gestión. Solo aparecerá públicamente si está publicada y vigente.`
                : `«${vacancy.title}» dejará de mostrarse en el sitio público. Puedes recuperarla desde el filtro Archivadas.`
              : ""}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={!editingEnabled}
            onClick={onConfirm}
            variant={isArchived ? "default" : "destructive"}
          >
            {isArchived ? "Restaurar vacante" : "Archivar vacante"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

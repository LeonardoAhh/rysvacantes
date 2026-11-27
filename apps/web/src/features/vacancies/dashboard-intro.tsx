import { Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

export function DashboardIntro({
  editingEnabled,
  onCreate,
}: {
  editingEnabled: boolean
  onCreate: () => void
}) {
  return (
    <section aria-labelledby="dashboard-title" className="dashboard-intro">
      <div className="dashboard-intro-copy">
        <h1 id="dashboard-title">Gestión de vacantes</h1>
        <p className="dashboard-description">
          Crea, edita y publica las oportunidades activas del equipo.
        </p>
      </div>
      <div className="dashboard-intro-actions">
        <Button
          className="dashboard-create-button"
          disabled={!editingEnabled}
          onClick={onCreate}
          size="lg"
          type="button"
        >
          <Plus aria-hidden="true" />
          Nueva vacante
        </Button>
      </div>
    </section>
  )
}

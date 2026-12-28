import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { MotionReveal } from "@/components/motion-reveal"
import { cn } from "@/lib/utils"
import "./responsible-hiring-notice.css"

const commitments = [
  {
    title: "Verificamos tu edad",
    description:
      "Las oportunidades están dirigidas a personas de 18 años o más. Durante la selección revisamos una identificación oficial vigente.",
  },
  {
    title: "Participas por decisión propia",
    description:
      "Participar en la selección y aceptar una oferta es tu decisión, sin presiones, engaños ni amenazas.",
  },
  {
    title: "Sin retención de documentos ni deudas",
    description:
      "No retenemos tus documentos personales ni imponemos deudas por reclutamiento, capacitación, uniformes o herramientas.",
  },
] as const

export function ResponsibleHiringNotice() {
  const [open, setOpen] = useState(false)

  return (
    <section
      aria-labelledby="responsible-hiring-title"
      className="responsible-hiring-notice page-container"
    >
      <MotionReveal
        className={cn(
          "surface-panel responsible-hiring-box",
          open && "is-open"
        )}
      >
        <div className="responsible-hiring-header">
          <div className="responsible-hiring-copy">
            <h2 id="responsible-hiring-title">Reclutamiento libre y seguro</h2>
            <p className="responsible-hiring-description">
              Prevenimos el trabajo forzado, el trabajo infantil y la trata de
              personas con una selección responsable.
            </p>
          </div>
          <Button
            aria-controls="responsible-hiring-commitments"
            aria-expanded={open}
            className="responsible-hiring-trigger"
            onClick={() => setOpen((current) => !current)}
            size="lg"
            type="button"
            variant="outline"
          >
            <span>{open ? "Ocultar compromisos" : "Ver compromisos"}</span>
            <ChevronDown aria-hidden="true" />
          </Button>
        </div>
        <div
          aria-hidden={!open}
          className="responsible-hiring-panel"
          id="responsible-hiring-commitments"
          inert={!open}
        >
          <div className="responsible-hiring-panel-inner">
            <ul className="responsible-hiring-commitments">
              {commitments.map(({ title, description }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </MotionReveal>
    </section>
  )
}

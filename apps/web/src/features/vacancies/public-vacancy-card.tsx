import type { CSSProperties } from "react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { PublicVacancySummary } from "./public-vacancy-summary"
import { VacancyShiftBadge } from "./vacancy-shift-badge"
import { vacancyWhatsAppCopy } from "./vacancy-whatsapp-copy"
import type { Vacancy } from "./vacancy-types"
import "./public-vacancy-card.css"

type PublicVacancyCardProps = {
  vacancy: Vacancy
  index: number
  onOpenDetails: (vacancy: Vacancy, trigger: HTMLButtonElement | null) => void
  onOpenWhatsApp: (vacancy: Vacancy, trigger: HTMLButtonElement | null) => void
}

export function PublicVacancyCardHeader({ vacancy }: { vacancy: Vacancy }) {
  return (
    <header className="public-vacancy-card-header">
      <div className="public-vacancy-tags">
        <Badge variant="secondary">{vacancy.area}</Badge>
        <VacancyShiftBadge shift={vacancy.shift} />
      </div>
      <h3 className="public-vacancy-title">{vacancy.title}</h3>
    </header>
  )
}

export function PublicVacancyCard({
  vacancy,
  index,
  onOpenDetails,
  onOpenWhatsApp,
}: PublicVacancyCardProps) {
  return (
    <li
      className="public-vacancy-item"
      style={{ "--card-order": index } as CSSProperties}
    >
      <article className="surface-card public-vacancy-card">
        <PublicVacancyCardHeader vacancy={vacancy} />

        <div className="public-vacancy-card-content">
          <PublicVacancySummary vacancy={vacancy} />
          <div className="public-vacancy-actions">
            <Button
              data-site-event="vacancy_detail"
              onClick={(event) => onOpenDetails(vacancy, event.currentTarget)}
              size="lg"
              type="button"
            >
              Ver detalles
            </Button>
            <Button
              aria-label={vacancyWhatsAppCopy.triggerAriaLabel(vacancy.title)}
              onClick={(event) => onOpenWhatsApp(vacancy, event.currentTarget)}
              size="lg"
              type="button"
              variant="outline"
            >
              {vacancyWhatsAppCopy.triggerLabel}
            </Button>
          </div>
        </div>
      </article>
    </li>
  )
}

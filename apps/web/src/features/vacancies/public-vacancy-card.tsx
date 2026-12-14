import { motion, useReducedMotion } from "motion/react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
  motionStagger,
} from "@/lib/motion"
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

export function PublicVacancyCard({
  vacancy,
  index,
  onOpenDetails,
  onOpenWhatsApp,
}: PublicVacancyCardProps) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.li
      animate={{ opacity: 1, y: 0 }}
      className="public-vacancy-item"
      initial={reducedMotion ? false : { opacity: 0, y: motionDistance.sm }}
      transition={
        reducedMotion
          ? instantTransition
          : {
              duration: motionDuration.base,
              delay: Math.min(index, 5) * motionStagger,
              ease: motionEase.emphasized,
            }
      }
    >
      <article className="public-vacancy-card">
        <header className="public-vacancy-card-header">
          <div className="public-vacancy-tags">
            <Badge variant="secondary">{vacancy.area}</Badge>
            <VacancyShiftBadge shift={vacancy.shift} />
          </div>
          <h3 className="public-vacancy-title">{vacancy.title}</h3>
        </header>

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
    </motion.li>
  )
}

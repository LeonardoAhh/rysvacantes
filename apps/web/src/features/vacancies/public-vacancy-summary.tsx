import { pendingLabel } from "@/lib/text"
import { formatVacancyPay, type Vacancy } from "./vacancy-types"

export function PublicVacancySummary({ vacancy }: { vacancy: Vacancy }) {
  return (
    <dl className="public-vacancy-details">
      <div className="public-vacancy-salary">
        <dt>Sueldo bruto</dt>
        <dd className="tabular-nums">{formatVacancyPay(vacancy)}</dd>
      </div>
      <div>
        <dt>Horario</dt>
        <dd className="tabular-nums">
          {vacancy.workSchedule.trim() || pendingLabel}
        </dd>
      </div>
      <div>
        <dt>Días</dt>
        <dd>{vacancy.workDays.trim() || pendingLabel}</dd>
      </div>
    </dl>
  )
}

import { PublicVacancyCardHeader } from "./public-vacancy-card"
import { PublicVacancySummary } from "./public-vacancy-summary"
import type { Vacancy, VacancyFormValues } from "./vacancy-types"

export function VacancyFormPreview({ values }: { values: VacancyFormValues }) {
  const vacancy: Vacancy = {
    ...values,
    id: "preview",
    version: 0,
    deletedAt: null,
    createdAt: "",
    isDemo: false,
  }

  return (
    <div className="vacancy-form-field vacancy-form-field-wide">
      <p className="vacancy-field-hint">Así la verán los candidatos.</p>
      <article className="surface-card public-vacancy-card">
        <PublicVacancyCardHeader vacancy={vacancy} />
        <PublicVacancySummary vacancy={vacancy} />
      </article>
    </div>
  )
}

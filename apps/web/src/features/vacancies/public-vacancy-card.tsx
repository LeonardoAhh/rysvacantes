import { Badge } from "@workspace/ui/components/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { PublicVacancyDetailsDialog } from "./public-vacancy-details-dialog"
import { PublicVacancySummary } from "./public-vacancy-summary"
import { VacancyShiftBadge } from "./vacancy-shift-badge"
import { VacancyWhatsAppContact } from "./vacancy-whatsapp-contact"
import { hasCompleteVacancyDetails, type Vacancy } from "./vacancy-types"
import "./public-vacancy-card.css"

export function PublicVacancyCard({ vacancy }: { vacancy: Vacancy }) {
  return (
    <li className="public-vacancy-item">
      <Card className="public-vacancy-card">
        <CardHeader className="public-vacancy-card-header">
          <div className="public-vacancy-tags">
            <Badge variant="secondary">{vacancy.area}</Badge>
            <VacancyShiftBadge shift={vacancy.shift} />
            {vacancy.isDemo && <Badge variant="outline">Ejemplo</Badge>}
            {!hasCompleteVacancyDetails(vacancy) && (
              <Badge variant="warning">Información pendiente</Badge>
            )}
          </div>
          <CardTitle className="public-vacancy-title">
            <h3>{vacancy.title}</h3>
          </CardTitle>
        </CardHeader>

        <CardContent className="public-vacancy-card-content">
          <PublicVacancySummary vacancy={vacancy} />
          <div className="public-vacancy-actions">
            <PublicVacancyDetailsDialog vacancy={vacancy} />
            <VacancyWhatsAppContact
              className="public-outline-cta public-vacancy-contact"
              vacancy={vacancy}
            />
          </div>
        </CardContent>
      </Card>
    </li>
  )
}

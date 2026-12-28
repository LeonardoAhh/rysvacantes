import { useRef, useState } from "react"
import { Check } from "lucide-react"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { pendingLabel } from "@/lib/text"
import { getPublicBenefits } from "./vacancy-benefits"
import { isMeaningfulVacancyDetail, type Vacancy } from "./vacancy-types"

type SheetTab = "puesto" | "requisitos" | "jornada" | "prestaciones"

function isSheetTab(value: unknown): value is SheetTab {
  return (
    value === "puesto" ||
    value === "requisitos" ||
    value === "jornada" ||
    value === "prestaciones"
  )
}

export function PublicVacancySheetTabs({ vacancy }: { vacancy: Vacancy }) {
  const [activeTab, setActiveTab] = useState<SheetTab>("puesto")
  const bodyRef = useRef<HTMLDivElement>(null)
  const benefits = getPublicBenefits(vacancy.benefits)
  const requirements = vacancy.requirements
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(isMeaningfulVacancyDetail)
  const hasRequirements = [
    vacancy.education,
    vacancy.experience,
    vacancy.requirements,
  ].some(isMeaningfulVacancyDetail)

  return (
    <Tabs
      className="public-vacancy-sheet-tabs"
      onValueChange={(value) => {
        if (!isSheetTab(value)) return
        setActiveTab(value)
        bodyRef.current?.scrollTo({ top: 0 })
      }}
      value={activeTab}
    >
      <div className="public-vacancy-sheet-tabbar">
        <TabsList
          aria-label="Secciones de la vacante"
          className="public-vacancy-sheet-tabs-list"
          variant="line"
        >
          <TabsTrigger value="puesto">Puesto</TabsTrigger>
          {hasRequirements && (
            <TabsTrigger value="requisitos">Requisitos</TabsTrigger>
          )}
          <TabsTrigger value="jornada">Jornada</TabsTrigger>
          <TabsTrigger value="prestaciones">Prestaciones</TabsTrigger>
        </TabsList>
      </div>

      <div className="public-vacancy-sheet-body scroll-hint" ref={bodyRef}>
        <TabsContent className="public-vacancy-section" value="puesto">
          <h3 className="sr-only">Puesto</h3>
          <p className="public-vacancy-description-text">
            {vacancy.description.trim() || pendingLabel}
          </p>
          <dl className="public-vacancy-details">
            <div>
              <dt>Ubicación</dt>
              <dd>{vacancy.location}</dd>
            </div>
            <div>
              <dt>Modalidad</dt>
              <dd>{vacancy.modality}</dd>
            </div>
            <div>
              <dt>Tipo de empleo</dt>
              <dd>{vacancy.employmentType}</dd>
            </div>
          </dl>
        </TabsContent>

        {hasRequirements && (
          <TabsContent
            className="public-vacancy-section public-vacancy-requirements"
            value="requisitos"
          >
            <h3 className="sr-only">Requisitos</h3>
            {(isMeaningfulVacancyDetail(vacancy.education) ||
              isMeaningfulVacancyDetail(vacancy.experience)) && (
              <dl className="public-vacancy-details">
                {isMeaningfulVacancyDetail(vacancy.education) && (
                  <div>
                    <dt>Escolaridad</dt>
                    <dd>{vacancy.education}</dd>
                  </div>
                )}
                {isMeaningfulVacancyDetail(vacancy.experience) && (
                  <div>
                    <dt>Experiencia</dt>
                    <dd>{vacancy.experience}</dd>
                  </div>
                )}
              </dl>
            )}
            {requirements.length > 0 && (
              <div className="public-vacancy-skills">
                <h4>Conocimientos y habilidades</h4>
                <ul>
                  {requirements.map((requirement, index) => (
                    <li key={`${requirement}-${index}`}>{requirement}</li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>
        )}

        <TabsContent className="public-vacancy-section" value="jornada">
          <h3 className="sr-only">Jornada</h3>
          <dl className="public-vacancy-details">
            <div>
              <dt>Horario laboral</dt>
              <dd className="tabular-nums">
                {vacancy.workSchedule.trim() || pendingLabel}
              </dd>
            </div>
            <div>
              <dt>Días de trabajo</dt>
              <dd>{vacancy.workDays.trim() || pendingLabel}</dd>
            </div>
            <div>
              <dt>Días de descanso</dt>
              <dd>{vacancy.restDays.trim() || pendingLabel}</dd>
            </div>
          </dl>
        </TabsContent>

        <TabsContent
          className="public-vacancy-section public-vacancy-benefits"
          value="prestaciones"
        >
          <h3 className="sr-only">Prestaciones</h3>
          {benefits.length > 0 ? (
            <ul>
              {benefits.map((benefit, index) => (
                <li key={`${benefit}-${index}`}>
                  <Check aria-hidden="true" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>{pendingLabel}</p>
          )}
        </TabsContent>
      </div>
    </Tabs>
  )
}

import { useRef, useState, type PointerEvent } from "react"
import { Check, X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { WhatsAppLink } from "@/components/whatsapp-link"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
import {
  getVacancyWhatsAppMessage,
  recruitmentPhones,
} from "@/lib/recruitment-contact"
import { pendingLabel } from "@/lib/text"
import { getPublicBenefits } from "./vacancy-benefits"
import {
  formatVacancyPay,
  isMeaningfulVacancyDetail,
  type Vacancy,
} from "./vacancy-types"
import { vacancyWhatsAppCopy } from "./vacancy-whatsapp-copy"
import "./public-vacancy-sheet.css"

type PublicVacancySheetProps = {
  vacancy: Vacancy | null
  open: boolean
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
}

export function PublicVacancySheet({
  vacancy,
  open,
  loading = false,
  error = null,
  onRetry,
  onOpenChange,
  onOpenChangeComplete,
}: PublicVacancySheetProps) {
  const reducedMotion = useReducedMotion()
  const [contactsForId, setContactsForId] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const dragStartYRef = useRef<number | null>(null)
  const showContacts = Boolean(open && vacancy && contactsForId === vacancy.id)

  function handleDragStart(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    dragStartYRef.current = event.clientY
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handleDragMove(event: PointerEvent<HTMLDivElement>) {
    if (dragStartYRef.current === null) return
    const delta = Math.max(0, event.clientY - dragStartYRef.current)
    setDragOffset(delta)
  }

  function handleDragEnd() {
    if (dragStartYRef.current === null) return
    const shouldClose = dragOffset >= 72
    dragStartYRef.current = null
    setDragOffset(0)
    if (shouldClose) onOpenChange(false)
  }

  const benefits = vacancy ? getPublicBenefits(vacancy.benefits) : []
  const requirements = vacancy
    ? vacancy.requirements
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(isMeaningfulVacancyDetail)
    : []
  const hasRequirements = vacancy
    ? [vacancy.education, vacancy.experience, vacancy.requirements].some(
        isMeaningfulVacancyDetail
      )
    : false

  return (
    <Sheet
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) {
          setContactsForId(null)
          setDragOffset(0)
          dragStartYRef.current = null
        }
        onOpenChangeComplete?.(nextOpen)
      }}
      open={open}
    >
      <SheetContent
        className="public-vacancy-sheet"
        showCloseButton={false}
        side="bottom"
        style={
          dragOffset > 0
            ? { transform: `translateY(${dragOffset}px)`, transition: "none" }
            : undefined
        }
      >
        <div
          aria-hidden="true"
          className="public-vacancy-sheet-drag-zone"
          onPointerCancel={handleDragEnd}
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
        >
          <span className="public-vacancy-sheet-handle" />
        </div>
        <SheetHeader className="public-vacancy-sheet-header">
          <div className="public-vacancy-sheet-heading">
            <div className="public-vacancy-sheet-heading-copy">
              <SheetTitle>
                {vacancy
                  ? vacancy.title
                  : loading
                    ? "Cargando vacante"
                    : "Vacante no disponible"}
              </SheetTitle>
              {vacancy && (
                <p className="public-vacancy-sheet-meta tabular-nums">
                  {vacancy.area}
                  {vacancy.shift ? ` · ${vacancy.shift}` : ""} ·{" "}
                  {formatVacancyPay(vacancy)}
                </p>
              )}
            </div>
            <Button
              aria-label="Cerrar detalles de la vacante"
              onClick={() => onOpenChange(false)}
              size="icon-lg"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        </SheetHeader>

        <div className="public-vacancy-sheet-body">
          {loading && !vacancy ? (
            <div className="public-vacancy-sheet-loading" role="status">
              <span className="sr-only">Cargando detalles de la vacante</span>
              <Skeleton className="public-vacancy-sheet-sk-line" />
              <Skeleton className="public-vacancy-sheet-sk-line public-vacancy-sheet-sk-short" />
              <Skeleton className="public-vacancy-sheet-sk-block" />
            </div>
          ) : error && !vacancy ? (
            <div className="public-vacancy-sheet-status" role="alert">
              <p>{error}</p>
              {onRetry && (
                <Button
                  onClick={onRetry}
                  size="lg"
                  type="button"
                  variant="outline"
                >
                  Reintentar
                </Button>
              )}
            </div>
          ) : !vacancy ? (
            <div className="public-vacancy-sheet-status" role="status">
              <p>
                Esta vacante ya no está publicada o la dirección no es válida.
              </p>
              <Button
                onClick={() => onOpenChange(false)}
                size="lg"
                type="button"
                variant="outline"
              >
                Ver vacantes disponibles
              </Button>
            </div>
          ) : (
            <div className="public-vacancy-sheet-sections">
              <section className="public-vacancy-section">
                <h3>Puesto</h3>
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
                  <div className="public-vacancy-salary">
                    <dt>Sueldo bruto</dt>
                    <dd className="tabular-nums">
                      {formatVacancyPay(vacancy)}
                    </dd>
                  </div>
                </dl>
              </section>

              {hasRequirements && (
                <section className="public-vacancy-section public-vacancy-requirements">
                  <h3>Requisitos</h3>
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
                </section>
              )}

              <section className="public-vacancy-section">
                <h3>Jornada</h3>
                <dl className="public-vacancy-details">
                  <div>
                    <dt>Turno</dt>
                    <dd>{vacancy.shift.trim() || pendingLabel}</dd>
                  </div>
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
              </section>

              <section className="public-vacancy-section public-vacancy-benefits">
                <h3>Prestaciones</h3>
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
              </section>
            </div>
          )}
        </div>

        {vacancy && (
          <footer className="public-vacancy-sheet-footer">
            <AnimatePresence initial={false} mode="wait">
              {showContacts ? (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="public-vacancy-sheet-contacts"
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, y: motionDistance.sm }
                  }
                  initial={
                    reducedMotion ? false : { opacity: 0, y: motionDistance.sm }
                  }
                  key="sheet-contacts"
                  transition={
                    reducedMotion
                      ? instantTransition
                      : {
                          duration: motionDuration.fast,
                          ease: motionEase.emphasized,
                        }
                  }
                >
                  <p className="public-vacancy-sheet-contacts-hint">
                    {vacancyWhatsAppCopy.dialogDescription}
                  </p>
                  <ul className="vacancy-whatsapp-options public-vacancy-sheet-whatsapp-list">
                    {recruitmentPhones.map(({ label, number, whatsapp }) => (
                      <li key={whatsapp}>
                        <WhatsAppLink
                          label={label}
                          message={getVacancyWhatsAppMessage(vacancy)}
                          number={number}
                          whatsapp={whatsapp}
                        />
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ) : (
                <motion.div
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  initial={reducedMotion ? false : { opacity: 0 }}
                  key="sheet-trigger"
                  transition={
                    reducedMotion
                      ? instantTransition
                      : {
                          duration: motionDuration.instant,
                          ease: motionEase.standard,
                        }
                  }
                >
                  <Button
                    aria-expanded={showContacts}
                    className="public-vacancy-sheet-contact"
                    onClick={() => setContactsForId(vacancy.id)}
                    size="lg"
                    type="button"
                  >
                    {vacancyWhatsAppCopy.triggerLabel}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </footer>
        )}
      </SheetContent>
    </Sheet>
  )
}

import { useSiteSettings } from "@/features/settings/site-settings-store"
import { useRef, useState, type PointerEvent } from "react"
import { X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { WhatsAppLink } from "@/components/whatsapp-link"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
import { getVacancyWhatsAppMessage } from "@/lib/recruitment-contact"
import { routes, vacancyQueryParam } from "@/lib/routes"
import { formatVacancyPay, type Vacancy } from "./vacancy-types"
import { vacancyWhatsAppCopy } from "./vacancy-whatsapp-copy"
import { PublicVacancySheetTabs } from "./public-vacancy-sheet-tabs"
import {
  PublicVacancySheetFooterSkeleton,
  PublicVacancySheetMetaSkeleton,
  PublicVacancySheetSkeleton,
} from "./public-vacancy-sheet-skeleton"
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
  const { contact } = useSiteSettings()
  const [contactsForId, setContactsForId] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const dragStartYRef = useRef<number | null>(null)
  const showContacts = Boolean(open && vacancy && contactsForId === vacancy.id)

  function handleDragStart(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    if (event.target instanceof Element && event.target.closest("button, a")) {
      return
    }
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
          className="public-vacancy-sheet-drag-surface"
          onPointerCancel={handleDragEnd}
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
        >
          <div aria-hidden="true" className="public-vacancy-sheet-drag-zone">
            <span className="public-vacancy-sheet-handle" />
          </div>
          <SheetHeader className="public-vacancy-sheet-header">
            <div className="public-vacancy-sheet-heading">
              <SheetTitle className="public-vacancy-sheet-title">
                {vacancy
                  ? vacancy.title
                  : loading
                    ? "Cargando vacante"
                    : "Vacante no disponible"}
              </SheetTitle>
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
            {!vacancy && loading && <PublicVacancySheetMetaSkeleton />}
            {vacancy && (
              <div className="public-vacancy-sheet-meta tabular-nums">
                <span className="public-vacancy-sheet-pay">
                  {formatVacancyPay(vacancy)}
                </span>
                <span className="public-vacancy-sheet-context">
                  {vacancy.area}
                  {vacancy.shift ? ` · ${vacancy.shift}` : ""}
                </span>
              </div>
            )}
          </SheetHeader>
        </div>

        {vacancy ? (
          <PublicVacancySheetTabs key={vacancy.id} vacancy={vacancy} />
        ) : loading ? (
          <PublicVacancySheetSkeleton />
        ) : (
          <div className="public-vacancy-sheet-body scroll-hint">
            {error ? (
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
            ) : (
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
            )}
          </div>
        )}

        {!vacancy && loading && <PublicVacancySheetFooterSkeleton />}
        {vacancy && (
          <footer className="public-vacancy-sheet-footer">
            <a
              className={buttonVariants({
                size: "lg",
                className: "public-vacancy-sheet-contact",
              })}
              href={`${routes.interview}?${vacancyQueryParam}=${encodeURIComponent(vacancy.id)}`}
            >
              Agendar entrevista
            </a>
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
                    {contact.phones.map(({ label, number, whatsapp }) => (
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
                    variant="brandOutline"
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

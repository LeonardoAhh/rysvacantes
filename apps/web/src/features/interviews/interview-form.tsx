import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { FieldError } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import { ErrorState } from "@/components/error-state"
import { routes, vacancyQueryParam } from "@/lib/routes"
import {
  bookInterview,
  InterviewBookingError,
  listInterviewSlots,
  listInterviewVacancies,
  type InterviewBooking,
  type InterviewSlot,
  type InterviewVacancyOption,
} from "./interview-api"
import { InterviewSlotPicker } from "./interview-slot-picker"

const undecided = "undecided"

// Two openings can share a title; the shift tells them apart.
const vacancyLabel = (vacancy?: InterviewVacancyOption) =>
  vacancy && `${vacancy.title} · ${vacancy.shift}`

type Errors = Partial<
  Record<"vacancy" | "slot" | "name" | "phone" | "privacy" | "form", string>
>

type Options = {
  slots: InterviewSlot[]
  vacancies: InterviewVacancyOption[]
}

// Shown at once on a return visit and refreshed on every mount; book_interview
// still checks the slot is free.
let cachedOptions: Options | null = null

export function InterviewForm({
  onBooked,
}: {
  onBooked: (booking: InterviewBooking) => void
}) {
  const [options, setOptions] = useState<Options | null>(cachedOptions)
  const [loadError, setLoadError] = useState(false)
  const [revision, setRevision] = useState(0)
  const [vacancyId, setVacancyId] = useState("")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [accepted, setAccepted] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      listInterviewSlots(controller.signal),
      listInterviewVacancies(controller.signal),
    ])
      .then(([slots, vacancies]) => {
        cachedOptions = { slots, vacancies }
        setOptions(cachedOptions)
        setLoadError(false)
        const requested = new URLSearchParams(window.location.search).get(
          vacancyQueryParam
        )
        if (requested && vacancies.some((vacancy) => vacancy.id === requested))
          setVacancyId((current) => current || requested)
      })
      .catch((error: unknown) => {
        // A failed background refresh keeps the options already on screen.
        if (!controller.signal.aborted && !cachedOptions)
          setLoadError(Boolean(error))
      })
    return () => controller.abort()
  }, [revision])

  function clearError(field: keyof Errors) {
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      form: undefined,
    }))
  }

  function retry() {
    setOptions(null)
    setLoadError(false)
    setRevision((current) => current + 1)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const digits = phone.replace(/\D/g, "")
    const next: Errors = {
      vacancy: vacancyId
        ? undefined
        : "Elige una vacante o marca Aún no decido.",
      slot:
        date && time ? undefined : "Elige el día y la hora de tu entrevista.",
      name: name.trim().length >= 3 ? undefined : "Escribe tu nombre completo.",
      phone:
        digits.length === 10 ? undefined : "Escribe tu teléfono a 10 dígitos.",
      privacy: accepted
        ? undefined
        : "Acepta el aviso de privacidad para continuar.",
    }
    setErrors(next)
    const firstInvalid = (
      ["vacancy", "slot", "name", "phone", "privacy"] as const
    ).find((field) => next[field])
    if (firstInvalid) {
      document.getElementById(`interview-${firstInvalid}`)?.focus()
      return
    }
    setSubmitting(true)
    try {
      onBooked(
        await bookInterview({
          fullName: name,
          phone: digits,
          vacancyId: vacancyId === undecided ? null : vacancyId,
          slot: { date, time },
        })
      )
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No pudimos agendar tu entrevista. Intenta de nuevo."
      if (error instanceof InterviewBookingError && error.slotTaken) {
        setTime("")
        setErrors({ slot: message })
        retry()
      } else setErrors({ form: message })
    } finally {
      setSubmitting(false)
    }
  }

  if (loadError)
    return (
      <ErrorState
        message="No pudimos cargar los horarios disponibles."
        onRetry={retry}
        secondaryHref={routes.contact}
        secondaryLabel="Escribir a Reclutamiento"
      />
    )

  if (!options)
    return (
      <div
        aria-busy="true"
        aria-label="Cargando horarios"
        className="interview-form"
        role="status"
      >
        {/* Same blocks and sizes as the form below, so nothing moves when it arrives. */}
        <div className="interview-field">
          <Skeleton className="interview-skeleton-label" />
          <Skeleton className="skeleton-control" />
        </div>
        <div className="interview-field">
          <Skeleton className="skeleton-line skeleton-text-base w-12" />
          {/* Two weeks hold about nine interview days. */}
          <div className="interview-chip-grid">
            {Array.from({ length: 9 }, (_, index) => (
              <Skeleton className="interview-skeleton-day" key={index} />
            ))}
          </div>
        </div>
        {[0, 1].map((index) => (
          <div className="interview-field" key={index}>
            <Skeleton className="interview-skeleton-label" />
            <Skeleton className="skeleton-control" />
          </div>
        ))}
        <Skeleton className="skeleton-control" />
        <Skeleton className="skeleton-control interview-submit" />
      </div>
    )

  if (options.slots.length === 0)
    return (
      <ErrorState
        message="Por ahora no hay horarios libres. Escríbenos y te buscamos un espacio."
        secondaryHref={routes.contact}
        secondaryLabel="Escribir a Reclutamiento"
      />
    )

  const vacancyTitle =
    vacancyId === undecided
      ? "Aún no decido"
      : vacancyLabel(
          options.vacancies.find((vacancy) => vacancy.id === vacancyId)
        )

  return (
    <form
      className="interview-form motion-fade"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="interview-field">
        <Label htmlFor="interview-vacancy">Vacante</Label>
        <Select
          onValueChange={(value) => {
            if (typeof value === "string") {
              setVacancyId(value)
              clearError("vacancy")
            }
          }}
          value={vacancyId}
        >
          <SelectTrigger
            aria-describedby={
              errors.vacancy ? "interview-vacancy-error" : undefined
            }
            aria-invalid={Boolean(errors.vacancy)}
            id="interview-vacancy"
          >
            <SelectValue>{vacancyTitle ?? "Elige una vacante"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {options.vacancies.map((vacancy) => (
              <SelectItem key={vacancy.id} value={vacancy.id}>
                {vacancyLabel(vacancy)}
              </SelectItem>
            ))}
            <SelectItem value={undecided}>Aún no decido</SelectItem>
          </SelectContent>
        </Select>
        {errors.vacancy && (
          <FieldError id="interview-vacancy-error">{errors.vacancy}</FieldError>
        )}
      </div>

      <div className="interview-slots" id="interview-slot" tabIndex={-1}>
        <InterviewSlotPicker
          date={date}
          error={errors.slot}
          onDateChange={(day) => {
            setDate(day)
            clearError("slot")
            setTime("")
          }}
          onTimeChange={(slotTime) => {
            setTime(slotTime)
            clearError("slot")
          }}
          slots={options.slots}
          time={time}
        />
      </div>

      <div className="interview-field">
        <Label htmlFor="interview-name">Nombre completo</Label>
        <Input
          aria-describedby={errors.name ? "interview-name-error" : undefined}
          aria-invalid={Boolean(errors.name)}
          autoComplete="name"
          id="interview-name"
          maxLength={120}
          onChange={(event) => {
            setName(event.target.value)
            clearError("name")
          }}
          value={name}
        />
        {errors.name && (
          <FieldError id="interview-name-error">{errors.name}</FieldError>
        )}
      </div>

      <div className="interview-field">
        <Label htmlFor="interview-phone">Teléfono (WhatsApp)</Label>
        <Input
          aria-describedby={errors.phone ? "interview-phone-error" : undefined}
          aria-invalid={Boolean(errors.phone)}
          autoComplete="tel-national"
          id="interview-phone"
          inputMode="numeric"
          maxLength={14}
          onChange={(event) => {
            setPhone(event.target.value)
            clearError("phone")
          }}
          placeholder="10 dígitos"
          type="tel"
          value={phone}
        />
        {errors.phone && (
          <FieldError id="interview-phone-error">{errors.phone}</FieldError>
        )}
      </div>

      <div className="interview-field">
        <div className="interview-consent">
          <Checkbox
            aria-describedby={
              errors.privacy ? "interview-privacy-error" : undefined
            }
            aria-invalid={Boolean(errors.privacy)}
            checked={accepted}
            id="interview-privacy"
            onCheckedChange={(checked) => {
              setAccepted(checked)
              clearError("privacy")
            }}
          />
          <Label htmlFor="interview-privacy">
            <span>
              Acepto el{" "}
              <a
                className="text-link"
                href={routes.privacy}
                rel="noopener"
                target="_blank"
              >
                aviso de privacidad
              </a>
            </span>
          </Label>
        </div>
        {errors.privacy && (
          <FieldError id="interview-privacy-error">{errors.privacy}</FieldError>
        )}
      </div>

      {errors.form && (
        <p className="interview-field-error motion-rise" role="alert">
          {errors.form}
        </p>
      )}

      <Button
        className="interview-submit"
        disabled={submitting}
        size="lg"
        type="submit"
      >
        {submitting && <Spinner aria-hidden="true" />}
        {submitting ? "Agendando" : "Agendar entrevista"}
      </Button>
    </form>
  )
}

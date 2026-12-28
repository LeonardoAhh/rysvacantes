import { getBusinessDate } from "@/lib/business-date"
import {
  baseHeaders,
  getSupabaseRestConfig,
} from "@/features/vacancies/public-vacancy-api"

export type InterviewSlot = { date: string; time: string }
export type InterviewVacancyOption = {
  id: string
  title: string
  shift: string
}
export type InterviewBooking = {
  id: string
  fullName: string
  vacancyTitle: string
  slot: InterviewSlot
}

const bookingErrors: Record<string, string> = {
  INTERVIEW_SLOT_UNAVAILABLE: "Ese horario se acaba de llenar. Elige otro.",
  INTERVIEW_ALREADY_BOOKED:
    "Este teléfono ya tiene una entrevista agendada. Si necesitas cambiarla, escribe a Reclutamiento por WhatsApp.",
  INTERVIEW_VACANCY_UNAVAILABLE:
    "Esa vacante ya no está disponible. Elige otra o marca Aún no decido.",
  INTERVIEW_INVALID_DATA: "Revisa tu nombre y tu teléfono de 10 dígitos.",
}

export class InterviewBookingError extends Error {
  readonly slotTaken: boolean
  constructor(message: string, slotTaken = false) {
    super(message)
    this.slotTaken = slotTaken
  }
}

export async function listInterviewSlots(
  signal?: AbortSignal
): Promise<InterviewSlot[]> {
  const { origin, key } = getSupabaseRestConfig()
  const response = await fetch(`${origin}/rest/v1/rpc/interview_slots`, {
    method: "POST",
    headers: baseHeaders(key, { "Content-Type": "application/json" }),
    body: "{}",
    signal,
  })
  if (!response.ok) throw new Error("No pudimos cargar los horarios.")
  const rows = (await response.json()) as {
    slot_date: string
    slot_time: string
  }[]
  return rows.map((row) => ({
    date: row.slot_date,
    // "09:00:00" → "9:00"; Postgres reads it back as the same time.
    time: row.slot_time.slice(0, 5).replace(/^0/, ""),
  }))
}

export async function listInterviewVacancies(
  signal?: AbortSignal
): Promise<InterviewVacancyOption[]> {
  const { origin, key } = getSupabaseRestConfig()
  const params = new URLSearchParams({
    select: "id,title,shift",
    status: "eq.published",
    deleted_at: "is.null",
    deadline: `gte.${getBusinessDate()}`,
    order: "title.asc",
    limit: "200",
  })
  const response = await fetch(`${origin}/rest/v1/vacancies?${params}`, {
    headers: baseHeaders(key),
    signal,
  })
  if (!response.ok) throw new Error("No pudimos cargar las vacantes.")
  return (await response.json()) as InterviewVacancyOption[]
}

export async function bookInterview(input: {
  fullName: string
  phone: string
  vacancyId: string | null
  slot: InterviewSlot
}): Promise<InterviewBooking> {
  const { origin, key } = getSupabaseRestConfig()
  const response = await fetch(`${origin}/rest/v1/rpc/book_interview`, {
    method: "POST",
    headers: baseHeaders(key, { "Content-Type": "application/json" }),
    body: JSON.stringify({
      p_full_name: input.fullName,
      p_phone: input.phone,
      p_vacancy_id: input.vacancyId,
      p_slot_date: input.slot.date,
      p_slot_time: input.slot.time,
      p_privacy_accepted: true,
    }),
  })
  if (!response.ok) {
    const { message = "" } = (await response.json().catch(() => ({}))) as {
      message?: string
    }
    throw new InterviewBookingError(
      bookingErrors[message] ??
        "No pudimos agendar tu entrevista. Intenta de nuevo.",
      message === "INTERVIEW_SLOT_UNAVAILABLE"
    )
  }
  const [row] = (await response.json()) as {
    id: string
    vacancy_title: string
  }[]
  if (!row) throw new InterviewBookingError("No pudimos agendar tu entrevista.")
  return {
    id: row.id,
    fullName: input.fullName.trim().replace(/\s+/g, " "),
    vacancyTitle: row.vacancy_title,
    slot: input.slot,
  }
}

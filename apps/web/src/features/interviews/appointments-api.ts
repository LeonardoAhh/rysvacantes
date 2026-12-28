import { getBusinessDate } from "@/lib/business-date"
import { supabase } from "@/lib/supabase"

export const appointmentStatuses = [
  "scheduled",
  "attended",
  "no_show",
  "cancelled",
] as const
export type AppointmentStatus = (typeof appointmentStatuses)[number]

export const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  scheduled: "Agendada",
  attended: "Asistió",
  no_show: "No asistió",
  cancelled: "Cancelada",
}

export type Appointment = {
  id: string
  full_name: string
  phone: string
  vacancy_title: string
  slot_date: string
  slot_time: string
  status: AppointmentStatus
}

function client() {
  if (!supabase)
    throw new Error("La conexión con el panel no está configurada.")
  return supabase
}

/** Today's and upcoming appointments, in interview order. */
export async function listUpcomingAppointments(): Promise<Appointment[]> {
  const { data, error } = await client()
    .from("interview_appointments")
    .select("id,full_name,phone,vacancy_title,slot_date,slot_time,status")
    .gte("slot_date", getBusinessDate())
    .order("slot_date")
    .order("slot_time")
    .order("created_at")
    .limit(500)
  if (error) throw new Error("No pudimos cargar las citas.")
  return data as Appointment[]
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
) {
  const { error } = await client()
    .from("interview_appointments")
    .update({ status })
    .eq("id", id)
  if (error) throw new Error("No pudimos guardar el cambio. Intenta de nuevo.")
}

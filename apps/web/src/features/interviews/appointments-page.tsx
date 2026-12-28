import { useEffect, useState } from "react"
import { CalendarX } from "lucide-react"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { AdminSidebar } from "@/components/admin-sidebar"
import { ErrorState } from "@/components/error-state"
import { useAdminDataCache } from "@/features/auth/admin-data-cache"
import { routes } from "@/lib/routes"
import {
  appointmentStatuses,
  appointmentStatusLabels,
  listUpcomingAppointments,
  updateAppointmentStatus,
  type Appointment,
  type AppointmentStatus,
} from "./appointments-api"
import { formatLongDay, properName } from "./interview-format"
import "./appointments.css"

function activeCount(items: Appointment[]) {
  const count = items.filter((item) => item.status !== "cancelled").length
  return count === 1 ? "1 cita" : `${count} citas`
}

function groupByDay(appointments: Appointment[]) {
  const days = new Map<string, Appointment[]>()
  for (const appointment of appointments)
    days.set(appointment.slot_date, [
      ...(days.get(appointment.slot_date) ?? []),
      appointment,
    ])
  return [...days]
}

const cacheKey = "appointments:upcoming"

export function AppointmentsPage() {
  const cache = useAdminDataCache()
  const [appointments, setLocalAppointments] = useState<Appointment[] | null>(
    () => cache?.get<Appointment[]>(cacheKey) ?? null
  )
  const [loadError, setLoadError] = useState(false)
  const [saveError, setSaveError] = useState("")

  const [revision, setRevision] = useState(0)

  function setAppointments(
    update: (current: Appointment[] | null) => Appointment[] | null
  ) {
    setLocalAppointments((current) => {
      const next = update(current)
      if (next) cache?.set(cacheKey, next)
      return next
    })
  }

  // Shows the cached list at once and refreshes it in the background.
  useEffect(() => {
    let active = true
    listUpcomingAppointments()
      .then((rows) => {
        if (!active) return
        cache?.set(cacheKey, rows)
        setLocalAppointments(rows)
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
    return () => {
      active = false
    }
  }, [cache, revision])

  function load() {
    setLoadError(false)
    setAppointments(() => null)
    setRevision((current) => current + 1)
  }

  async function changeStatus(
    appointment: Appointment,
    status: AppointmentStatus
  ) {
    const previous = appointment.status
    const apply = (value: AppointmentStatus) =>
      setAppointments(
        (current) =>
          current?.map((item) =>
            item.id === appointment.id ? { ...item, status: value } : item
          ) ?? current
      )
    apply(status)
    setSaveError("")
    try {
      await updateAppointmentStatus(appointment.id, status)
    } catch (error) {
      apply(previous)
      setSaveError(
        error instanceof Error ? error.message : "No pudimos guardar el cambio."
      )
    }
  }

  return (
    <div className="appointments-page">
      <a className="skip-link" href="#appointments-content">
        Saltar al contenido
      </a>
      <div className="admin-layout">
        <AdminSidebar activePath={routes.appointments} />
        <main
          className="admin-content appointments-content"
          id="appointments-content"
          tabIndex={-1}
        >
          <div className="appointments-intro">
            <h1>Citas de entrevista</h1>
            <p>Entrevistas de hoy y próximas, agendadas desde el sitio.</p>
          </div>

          {saveError && (
            <p className="appointments-save-error" role="alert">
              {saveError}
            </p>
          )}

          {loadError ? (
            <ErrorState message="No pudimos cargar las citas." onRetry={load} />
          ) : !appointments ? (
            <div
              aria-busy="true"
              aria-label="Cargando citas"
              className="appointments-days"
              role="status"
            >
              {/* One day with two appointments, on the real list classes. */}
              <div aria-hidden="true" className="appointments-day">
                <Skeleton className="skeleton-line skeleton-text-lg w-1/2" />
                <ul className="appointments-list">
                  {[0, 1].map((index) => (
                    <li className="appointments-item" key={index}>
                      <Skeleton className="skeleton-line skeleton-text-lg w-12" />
                      <div className="appointments-person">
                        <Skeleton className="skeleton-line skeleton-text-base w-2/3" />
                        <Skeleton className="skeleton-line w-1/2" />
                        <Skeleton className="skeleton-line w-1/3" />
                      </div>
                      <Skeleton className="skeleton-control appointments-status" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : appointments.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CalendarX aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>Sin citas próximas</EmptyTitle>
                <EmptyDescription>
                  Las entrevistas que se agenden desde el sitio aparecerán aquí.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="appointments-days">
              {groupByDay(appointments).map(([day, items]) => (
                <section
                  aria-labelledby={`appointments-${day}`}
                  className="appointments-day"
                  key={day}
                >
                  <h2 id={`appointments-${day}`}>
                    {formatLongDay(day)}{" "}
                    <span className="appointments-count tabular-nums">
                      {activeCount(items)}
                    </span>
                  </h2>
                  <ul className="appointments-list">
                    {items.map((item) => (
                      <li
                        className="appointments-item"
                        data-status={item.status}
                        key={item.id}
                      >
                        <strong className="appointments-time tabular-nums">
                          {item.slot_time.slice(0, 5)}
                        </strong>
                        <div className="appointments-person">
                          <span className="appointments-name">
                            {properName(item.full_name)}
                          </span>
                          <span>{item.vacancy_title}</span>
                          <a
                            className="text-link tabular-nums"
                            href={`https://wa.me/52${item.phone}`}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            {item.phone.replace(
                              /(\d{3})(\d{3})(\d{4})/,
                              "$1 $2 $3"
                            )}
                          </a>
                        </div>
                        <Select
                          onValueChange={(value) => {
                            if (
                              typeof value === "string" &&
                              value !== item.status
                            )
                              void changeStatus(
                                item,
                                value as AppointmentStatus
                              )
                          }}
                          value={item.status}
                        >
                          <SelectTrigger
                            aria-label={`Estado de la cita de ${properName(item.full_name)}`}
                            className="appointments-status"
                          >
                            <SelectValue>
                              {appointmentStatusLabels[item.status]}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {appointmentStatuses.map((status) => (
                              <SelectItem key={status} value={status}>
                                {appointmentStatusLabels[status]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

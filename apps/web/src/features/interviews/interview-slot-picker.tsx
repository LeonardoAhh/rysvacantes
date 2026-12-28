import type { InterviewSlot } from "./interview-api"
import { formatDayParts, formatLongDay } from "./interview-format"

type InterviewSlotPickerProps = {
  slots: readonly InterviewSlot[]
  date: string
  time: string
  error?: string
  onDateChange: (date: string) => void
  onTimeChange: (time: string) => void
}

export function InterviewSlotPicker({
  slots,
  date,
  time,
  error,
  onDateChange,
  onTimeChange,
}: InterviewSlotPickerProps) {
  const days = [...new Set(slots.map((slot) => slot.date))]
  const times = slots.filter((slot) => slot.date === date)

  return (
    <>
      <fieldset className="interview-fieldset">
        <legend>Día</legend>
        <div className="interview-chip-grid">
          {days.map((day) => {
            const parts = formatDayParts(day)
            return (
              <label className="interview-chip interview-day-chip" key={day}>
                <input
                  checked={day === date}
                  className="sr-only"
                  name="interview-day"
                  onChange={() => onDateChange(day)}
                  type="radio"
                  value={day}
                  aria-label={formatLongDay(day)}
                />
                <span aria-hidden="true">{parts.weekday}</span>
                <strong aria-hidden="true" className="tabular-nums">
                  {parts.day} {parts.month}
                </strong>
              </label>
            )
          })}
        </div>
      </fieldset>

      {date && (
        <fieldset
          aria-describedby={error ? "interview-time-error" : undefined}
          className="interview-fieldset"
        >
          <legend>Hora</legend>
          <div className="interview-chip-grid">
            {times.map((slot) => (
              <label className="interview-chip" key={slot.time}>
                <input
                  checked={slot.time === time}
                  className="sr-only"
                  name="interview-time"
                  onChange={() => onTimeChange(slot.time)}
                  type="radio"
                  value={slot.time}
                />
                <strong className="tabular-nums">{slot.time}</strong>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {error && (
        <p
          className="interview-field-error motion-rise"
          id="interview-time-error"
          role="alert"
        >
          {error}
        </p>
      )}
    </>
  )
}

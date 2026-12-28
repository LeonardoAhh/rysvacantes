// Slot dates are calendar days in Querétaro; noon UTC keeps every time zone on the same day.
const asDay = (date: string) => new Date(`${date}T12:00:00Z`)

const longDay = new Intl.DateTimeFormat("es-MX", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
})
const shortWeekday = new Intl.DateTimeFormat("es-MX", {
  weekday: "short",
  timeZone: "UTC",
})
const shortMonth = new Intl.DateTimeFormat("es-MX", {
  month: "short",
  timeZone: "UTC",
})

const capitalize = (text: string) =>
  text.charAt(0).toLocaleUpperCase("es-MX") + text.slice(1)
const clean = (text: string) => capitalize(text.replace(".", ""))

/** "Lunes 29 de diciembre" */
export function formatLongDay(date: string) {
  return capitalize(longDay.format(asDay(date)).replace(",", ""))
}

/** { weekday: "Lun", day: "29", month: "Dic" } for the day picker. */
export function formatDayParts(date: string) {
  const day = asDay(date)
  return {
    weekday: clean(shortWeekday.format(day)),
    day: String(day.getUTCDate()),
    month: clean(shortMonth.format(day)),
  }
}

/** "Lun 29 dic · 10:00" */
export function formatShortSlot(date: string, time: string) {
  const { weekday, day, month } = formatDayParts(date)
  return `${weekday} ${day} ${month.toLocaleLowerCase("es-MX")} · ${time}`
}

const lowercaseParticles = new Set(["de", "del", "la", "las", "los", "y"])

/** "MARÍA DE LA LUZ pérez" → "María de la Luz Pérez" */
export function properName(text: string) {
  return text
    .trim()
    .toLocaleLowerCase("es-MX")
    .split(/\s+/)
    .map((word, index) =>
      index > 0 && lowercaseParticles.has(word) ? word : capitalize(word)
    )
    .join(" ")
}

// Shipped defaults; the live contact comes from site_settings.contact when it exists.
export const recruitmentEmail = "reclutamientoqro@vinoplastic.com.mx"

export type RecruitmentPhone = {
  label: string
  number: string
  /** wa.me id: 521 + 10 digits. */
  whatsapp: string
}

export const recruitmentPhones: readonly RecruitmentPhone[] = [
  { label: "Línea 1", number: "442 509 5534", whatsapp: "5214425095534" },
  { label: "Línea 2", number: "55 1525 4782", whatsapp: "5215515254782" },
]

/** "442 509 5534" → "5214425095534"; null unless it has exactly 10 digits. */
export function whatsappFromNumber(number: string) {
  const digits = number.replace(/\D/g, "")
  return digits.length === 10 ? `521${digits}` : null
}

export function getWhatsAppUrl(
  whatsapp: RecruitmentPhone["whatsapp"],
  text?: string
) {
  const whatsappUrl = new URL(`https://wa.me/${whatsapp}`)
  if (text) whatsappUrl.searchParams.set("text", text)
  return whatsappUrl.toString()
}

export function getVacancyWhatsAppMessage(vacancy: { title: string }) {
  return `Hola, me interesa la vacante "${vacancy.title}" de ViñoPlastic. ¿Cuál es el siguiente paso?`
}

export function getVacancyWhatsAppUrl(
  vacancy: { title: string },
  whatsapp: RecruitmentPhone["whatsapp"]
) {
  return getWhatsAppUrl(whatsapp, getVacancyWhatsAppMessage(vacancy))
}

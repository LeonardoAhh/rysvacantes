export const recruitmentEmail = "reclutamientoqro@vinoplastic.com.mx"

export const recruitmentPhones = [
  { label: "Línea 1", number: "442 509 5534", whatsapp: "5214425095534" },
  { label: "Línea 2", number: "55 1525 4782", whatsapp: "5215515254782" },
] as const

export type RecruitmentPhone = (typeof recruitmentPhones)[number]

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

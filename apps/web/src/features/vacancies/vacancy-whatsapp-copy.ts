export const vacancyWhatsAppCopy = {
  triggerLabel: "Consultar por WhatsApp",
  triggerAriaLabel: (title: string) =>
    `Consultar por WhatsApp sobre la vacante ${title}`,
  dialogTitle: "Consultar por WhatsApp",
  dialogDescription:
    "Elige una línea de Reclutamiento para iniciar la conversación.",
  contactAriaLabel: (label: string, number: string) =>
    `Escribir por WhatsApp a ${label}, ${number} (se abre en otra ventana)`,
} as const

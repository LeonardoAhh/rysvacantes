// Shipped defaults; the live lists come from site_settings.catalogs when it exists.
export const vacancyCatalogFields = [
  "area",
  "shift",
  "location",
  "modality",
  "education",
  "workSchedule",
  "workDays",
  "restDays",
] as const

export type VacancyCatalogField = (typeof vacancyCatalogFields)[number]

export type VacancyCatalogs = Record<VacancyCatalogField, string[]> & {
  /** Turno → horario sugerido. */
  shiftSchedules: Record<string, string>
  /** Días de trabajo → días de descanso. */
  restDaysByWorkDays: Record<string, string>
}

export const defaultVacancyCatalogs: VacancyCatalogs = {
  shift: ["Turno 1", "Turno 2", "Turno 3", "Turno 4", "Mixto", "Rolados"],
  area: [
    "Almacén",
    "Producción",
    "Taller de Moldes",
    "Mantenimiento",
    "Logística",
    "Recursos Humanos",
    "Sistema",
    "Calidad",
    "Proyectos",
  ],
  location: ["Parque Industrial Querétaro", "Iztapalapa"],
  modality: ["Presencial", "Híbrida"],
  education: [
    "Primaria",
    "Secundaria",
    "Preparatoria",
    "TSU",
    "Licenciatura",
    "Ingeniería",
  ],
  workSchedule: [
    "6:00 - 14:00",
    "14:00 - 22:00",
    "22:00 - 6:00",
    "8:00 - 18:00",
  ],
  workDays: ["Lun - Sab", "Mie - Dom", "Vie - Mar"],
  restDays: ["Dom", "Lun - Mar", "Mie - Jue"],
  shiftSchedules: {
    "Turno 1": "6:00 - 14:00",
    "Turno 2": "14:00 - 22:00",
    "Turno 3": "22:00 - 6:00",
  },
  restDaysByWorkDays: {
    "Lun - Sab": "Dom",
    "Mie - Dom": "Lun - Mar",
    "Vie - Mar": "Mie - Jue",
  },
}

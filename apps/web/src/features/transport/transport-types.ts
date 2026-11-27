export type TransportStop = {
  area: string
  reference: string
  times: readonly [string | null, string | null, string | null]
}

export type TransportRoute = {
  id: string
  name: string
  stops: readonly TransportStop[]
}

export const transportShifts = [
  "1.er turno",
  "2.º turno",
  "3.er turno",
] as const

// Los valores null corresponden a celdas "N/A" en el horario vigente de Reclutamiento.
export function stop(
  area: string,
  reference: string,
  first: string | null,
  second: string | null,
  third: string | null
): TransportStop {
  return { area, reference, times: [first, second, third] }
}

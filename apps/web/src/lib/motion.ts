export const motionDuration = {
  instant: 0.08,
  fast: 0.16,
  base: 0.24,
} as const

export const motionStagger = 0.05

export const motionEase = {
  standard: "easeOut",
  emphasized: [0.22, 1, 0.36, 1],
} as const

export const motionDistance = {
  sm: 4,
  md: 8,
} as const

export const instantTransition = { duration: 0 } as const

export const searchDebounceMs = 350

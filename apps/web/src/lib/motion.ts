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

/** Skeleton and content swap in place with a cross-fade; cards bring their own extrusion (motion.css). */
export function crossFade(reducedMotion: boolean | null) {
  return reducedMotion
    ? { initial: false as const, transition: instantTransition }
    : {
        initial: { opacity: 0 },
        exit: { opacity: 0 },
        transition: {
          duration: motionDuration.fast,
          ease: motionEase.standard,
        },
      }
}

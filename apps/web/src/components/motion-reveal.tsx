import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"

type MotionRevealProps = {
  children: ReactNode
  className?: string
  delay?: number
}

export function MotionReveal({
  children,
  className,
  delay = 0,
}: MotionRevealProps) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: motionDistance.md }}
      transition={
        reducedMotion
          ? instantTransition
          : {
              duration: motionDuration.base,
              delay,
              ease: motionEase.emphasized,
            }
      }
      viewport={{ once: true, amount: 0.15 }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      {children}
    </motion.div>
  )
}

import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type RefObject,
} from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  instantTransition,
  motionDistance,
  motionDuration,
  motionEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import "./wizard-step-viewport.css"

const heightTransition = {
  duration: motionDuration.base,
  ease: motionEase.emphasized,
}
const stepTransition = {
  duration: motionDuration.fast,
  ease: motionEase.emphasized,
}

type WizardStepViewportProps = {
  stepKey: string | number
  direction: -1 | 0 | 1
  className?: string
  contentClassName?: string
  contentProps?: Omit<
    ComponentPropsWithoutRef<"div">,
    "children" | "className"
  >
  scrollRef?: RefObject<HTMLDivElement | null>
  children: ReactNode
}

export function WizardStepViewport({
  stepKey,
  direction,
  className,
  contentClassName,
  contentProps,
  scrollRef,
  children,
}: WizardStepViewportProps) {
  const reducedMotion = useReducedMotion()
  const measureRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | null>(null)
  const [animateHeight, setAnimateHeight] = useState(false)
  const [resizing, setResizing] = useState(false)

  useLayoutEffect(() => {
    const element = measureRef.current
    if (!element) return

    const syncHeight = () => {
      const nextHeight = Math.ceil(element.getBoundingClientRect().height)
      if (nextHeight > 0) {
        setHeight((current) => (current === nextHeight ? current : nextHeight))
      }
    }

    syncHeight()
    const observer = new ResizeObserver(syncHeight)
    observer.observe(element)
    const frame = window.requestAnimationFrame(() => setAnimateHeight(true))

    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
    }
  }, [])

  useLayoutEffect(() => {
    const element = measureRef.current
    if (!element) return
    const nextHeight = Math.ceil(element.getBoundingClientRect().height)
    if (nextHeight > 0) {
      setHeight((current) => (current === nextHeight ? current : nextHeight))
    }
  }, [stepKey])

  const shouldAnimateHeight = animateHeight && !reducedMotion

  return (
    <motion.div
      animate={height !== null ? { height } : undefined}
      className={cn("wizard-step-viewport", className)}
      data-resizing={resizing ? "true" : undefined}
      initial={false}
      onAnimationComplete={() => setResizing(false)}
      onAnimationStart={() => {
        if (shouldAnimateHeight) setResizing(true)
      }}
      ref={scrollRef}
      transition={shouldAnimateHeight ? heightTransition : instantTransition}
    >
      <div className="wizard-step-measure" ref={measureRef}>
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            animate={{ opacity: 1, x: 0 }}
            className="wizard-step-panel"
            exit={
              direction === 0 || reducedMotion
                ? undefined
                : { opacity: 0, x: -direction * motionDistance.md }
            }
            initial={
              direction === 0 || reducedMotion
                ? false
                : { opacity: 0, x: direction * motionDistance.md }
            }
            key={stepKey}
            transition={reducedMotion ? instantTransition : stepTransition}
          >
            <div
              {...contentProps}
              className={cn("wizard-step-content", contentClassName)}
            >
              {children}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { crossFade } from "@/lib/motion"

export function DashboardListingCount({
  loading,
  total,
}: {
  loading: boolean
  total: number
}) {
  const swapMotion = crossFade(useReducedMotion())

  return (
    <div aria-live="polite" className="dashboard-listing-count tabular-nums">
      {loading ? (
        <Skeleton className="skeleton-line w-24" />
      ) : (
        <AnimatePresence initial={false} mode="wait">
          <motion.span
            animate={{ opacity: 1 }}
            className="inline-block"
            key={total}
            {...swapMotion}
          >
            {total} {total === 1 ? "resultado" : "resultados"}
          </motion.span>
        </AnimatePresence>
      )}
    </div>
  )
}

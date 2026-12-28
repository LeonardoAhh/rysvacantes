import { useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react"
import { clientLogos } from "./about-content"
import "./about-clients.css"

const slotCount = 3
const cycleMs = 3000
const slotStagger = 0.15

// Three tiles, two logos each: tile n shows logos n and n + 3.
const slots = Array.from({ length: slotCount }, (_, slot) =>
  clientLogos.filter((_, index) => index % slotCount === slot)
)

export function AboutClients() {
  const reducedMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: "200px" })
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const cycling = !reducedMotion && inView && !paused

  useEffect(() => {
    if (!cycling) return
    // Fetch the hidden logos before the first swap so the tile never blinks empty.
    clientLogos.forEach((client) => {
      new Image().src = client.image
    })
    const id = window.setInterval(() => setStep((s) => s + 1), cycleMs)
    return () => window.clearInterval(id)
  }, [cycling])

  // Reduced motion: no rotation, all six logos stay in view.
  const tiles = reducedMotion ? clientLogos.map((client) => [client]) : slots

  return (
    <div
      className="about-clients"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      ref={ref}
    >
      <h3>Empresas con las que hemos trabajado</h3>
      <ul className="sr-only">
        {clientLogos.map((client) => (
          <li key={client.name}>{client.name}</li>
        ))}
      </ul>
      <div aria-hidden="true" className="about-clients-grid">
        {tiles.map((logos, index) => {
          const client = logos[step % logos.length]
          return (
            <div className="about-client-item" key={index}>
              <AnimatePresence initial={false}>
                <motion.div
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  className="about-client-logo"
                  exit={{ y: -20, opacity: 0, filter: "blur(8px)" }}
                  initial={{ y: 20, opacity: 0, filter: "blur(8px)" }}
                  key={client.name}
                  transition={{
                    duration: 0.5,
                    delay: index * slotStagger,
                    ease: "easeInOut",
                  }}
                >
                  <img
                    alt=""
                    data-invert-on-dark={
                      "invertOnDark" in client ? client.invertOnDark : undefined
                    }
                    decoding="async"
                    height={client.height}
                    loading="lazy"
                    src={client.image}
                    width={client.width}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}

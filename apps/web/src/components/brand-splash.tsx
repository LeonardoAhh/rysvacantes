import { useEffect, useId, useRef, useState, type CSSProperties } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { instantTransition, motionDuration, motionEase } from "@/lib/motion"
import "./brand-splash.css"

const BRAND_SPLASH_KEY = "vp:bienvenida"
const BRAND_SPLASH_ATTR = "data-brand-splash"
const BRAND_SPLASH_SEEN = "visto"

const SPLASH_HOLD_MS = 200
const LOGO_FONT = "'Arial Black', var(--font-heading-family), sans-serif"

const BLADES = Array.from({ length: 22 }, (_, index) => {
  const x = 110 + Math.floor(index / 2) * 23 + (index % 2) * 12
  const width = index % 2 === 0 ? 11 : 9
  return {
    index,
    points: `${x},93 ${x + width},93 ${x + width - 6},115 ${x - 6},115`,
    cyan: index % 2 === 0,
  }
})

function hasSeenSplash() {
  if (typeof document === "undefined") return false
  if (window.location.pathname !== "/" && window.location.pathname !== "") {
    return true
  }
  return (
    document.documentElement.getAttribute(BRAND_SPLASH_ATTR) ===
    BRAND_SPLASH_SEEN
  )
}

export function BrandLogo({ className }: { className?: string }) {
  const id = `vp-logo-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const clipIno = `${id}-ino`
  const clipPlastic = `${id}-plastic`
  const navy = "var(--color-brand)"
  const red = "var(--color-brand-logo-red)"

  return (
    <svg
      aria-label="ViñoPlastic"
      className={className}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      viewBox="0 0 420 175"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <clipPath id={clipIno}>
          <rect height="46" width="210" x="172" y="34" />
        </clipPath>
        <clipPath id={clipPlastic}>
          <rect height="82" width="398" x="12" y="80" />
        </clipPath>
      </defs>

      <g className="brand-splash-hopper">
        <path
          d="M 78 14 L 78 44 L 106 86 L 134 86 L 162 44 L 162 14"
          fill="none"
          stroke={navy}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="11"
        />
      </g>

      <g clipPath={`url(#${clipIno})`}>
        <text
          className="brand-splash-ino"
          fill={navy}
          fontFamily={LOGO_FONT}
          fontSize="40"
          fontWeight="900"
          lengthAdjust="spacingAndGlyphs"
          letterSpacing="2"
          textLength="155"
          x="176"
          y="74"
        >
          IÑO
        </text>
      </g>

      <g>
        <rect
          className="brand-splash-shaft"
          fill={navy}
          height="6"
          rx="2"
          width="268"
          x="104"
          y="101"
        />
        {BLADES.map((blade) => (
          <polygon
            className="brand-splash-blade"
            fill={blade.cyan ? "var(--color-brand-logo-cyan)" : navy}
            key={blade.index}
            points={blade.points}
            style={{ "--i": blade.index } as CSSProperties}
          />
        ))}
      </g>

      <g>
        <path
          className="brand-splash-barrel"
          d="M 106 87 L 86 87 L 86 121 L 376 121 L 376 87 L 134 87"
          fill="none"
          stroke={red}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4.5"
        />
        <g className="brand-splash-nozzle">
          <rect
            fill="none"
            height="26"
            rx="1.5"
            stroke={red}
            strokeWidth="4"
            width="12"
            x="376"
            y="91"
          />
          <path
            d="M 388 96 L 398 98 L 398 110 L 388 112"
            fill="none"
            stroke={red}
            strokeLinejoin="round"
            strokeWidth="4"
          />
        </g>
      </g>

      <g clipPath={`url(#${clipPlastic})`}>
        <g className="brand-splash-plastic">
          <text
            fill={navy}
            fontFamily={LOGO_FONT}
            fontSize="84"
            fontWeight="900"
            x="16"
            y="156"
          >
            P
          </text>
          <text
            fill={navy}
            fontFamily={LOGO_FONT}
            fontSize="36"
            fontWeight="900"
            lengthAdjust="spacingAndGlyphs"
            textLength="312"
            x="86"
            y="156"
          >
            LASTIC
          </text>
        </g>
      </g>
    </svg>
  )
}

export function BrandSplash() {
  const reducedMotion = useReducedMotion()
  const [visible, setVisible] = useState(
    () => !hasSeenSplash() && !reducedMotion
  )
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.setAttribute(
        BRAND_SPLASH_ATTR,
        BRAND_SPLASH_SEEN
      )
      return
    }
    if (!visible) return
    let cancelled = false
    let timer: number | undefined
    let frame = 0

    const hide = () => {
      if (!cancelled) setVisible(false)
    }

    // Espera un cuadro tras hidratar para que el armado del SVG no avance mientras carga JS.
    frame = window.requestAnimationFrame(() => {
      const root = rootRef.current
      if (cancelled || !root) return
      root.setAttribute("data-armando", "")
      const animations = root
        .getAnimations({ subtree: true })
        .map((a) => a.finished)
      Promise.all(animations)
        .catch(() => undefined)
        .then(() => {
          if (!cancelled) {
            timer = window.setTimeout(hide, SPLASH_HOLD_MS)
          }
        })
    })

    window.addEventListener("pointerdown", hide, { once: true })
    window.addEventListener("keydown", hide, { once: true })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      window.removeEventListener("pointerdown", hide)
      window.removeEventListener("keydown", hide)
    }
  }, [reducedMotion, visible])

  function markSeen() {
    document.documentElement.setAttribute(BRAND_SPLASH_ATTR, BRAND_SPLASH_SEEN)
    try {
      sessionStorage.setItem(BRAND_SPLASH_KEY, BRAND_SPLASH_SEEN)
    } catch {
      // Sin sessionStorage la bienvenida se vuelve a mostrar al recargar.
    }
  }

  return (
    <AnimatePresence onExitComplete={markSeen}>
      {visible && (
        <motion.div
          className="brand-splash"
          exit={{ opacity: 0 }}
          initial={false}
          key="brand-splash"
          ref={rootRef}
          transition={
            reducedMotion
              ? instantTransition
              : { duration: motionDuration.base, ease: motionEase.standard }
          }
        >
          <BrandLogo className="brand-splash-logo" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

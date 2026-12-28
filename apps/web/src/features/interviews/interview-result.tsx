import { useEffect, useRef, useState } from "react"
import { CircleCheck, Download, Share2 } from "lucide-react"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ErrorState } from "@/components/error-state"
import { routes } from "@/lib/routes"
import type { InterviewBooking } from "./interview-api"
import { formatLongDay } from "./interview-format"
import { createInterviewPass } from "./interview-pass"

const fileName = "pase-entrevista-vinoplastic.png"

export function InterviewResult({ booking }: { booking: InterviewBooking }) {
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null)
  const [failed, setFailed] = useState(false)
  const [revision, setRevision] = useState(0)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const day = formatLongDay(booking.slot.date)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  useEffect(() => {
    let active = true
    let url: string | null = null
    createInterviewPass({
      fullName: booking.fullName,
      vacancyTitle: booking.vacancyTitle,
      date: booking.slot.date,
      time: booking.slot.time,
    })
      .then((blob) => {
        if (!active) return
        url = URL.createObjectURL(blob)
        setImage({ blob, url })
        setFailed(false)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [booking, revision])

  const file = image
    ? new File([image.blob], fileName, { type: "image/png" })
    : null
  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }))

  async function share() {
    if (!file) return
    try {
      await navigator.share({ files: [file], title: "Pase de entrevista" })
    } catch {
      /* Closing the share sheet is not an error. */
    }
  }

  return (
    <section
      aria-labelledby="interview-result-title"
      className="interview-result"
    >
      <div className="interview-result-heading">
        <CircleCheck aria-hidden="true" className="motion-confirm" />
        <h2 id="interview-result-title" ref={headingRef} tabIndex={-1}>
          Tu entrevista quedó agendada
        </h2>
      </div>
      {/* Date, place and the ID requirement live on the pass; the page only says what to do with it. */}
      <p className="interview-result-summary">
        Guarda tu pase y preséntalo en caseta.
      </p>

      {failed ? (
        <ErrorState
          message="No pudimos generar tu pase."
          onRetry={() => setRevision((n) => n + 1)}
        />
      ) : image ? (
        <img
          alt={`Pase de entrevista de ${booking.fullName}, ${booking.vacancyTitle}, ${day} a las ${booking.slot.time}`}
          className="interview-pass-image"
          src={image.url}
        />
      ) : (
        <Skeleton className="interview-pass-skeleton" />
      )}

      <div className="public-action-row">
        {image && (
          <a
            className={buttonVariants({ size: "lg" })}
            download={fileName}
            href={image.url}
          >
            <Download aria-hidden="true" />
            Guardar pase
          </a>
        )}
        {canShare && (
          <Button
            onClick={share}
            size="lg"
            type="button"
            variant="brandOutline"
          >
            <Share2 aria-hidden="true" />
            Compartir
          </Button>
        )}
      </div>
      <p className="interview-result-note">
        ¿Necesitas cambiar tu cita?{" "}
        <a className="text-link" href={routes.contact}>
          Escribe a Reclutamiento
        </a>
      </p>
    </section>
  )
}

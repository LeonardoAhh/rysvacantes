import { useState } from "react"
import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import "@/components/public-page-shell.css"
import { getBusinessDate } from "@/lib/business-date"
import type { InterviewBooking } from "./interview-api"
import { HiringDocuments } from "./hiring-documents"
import { InterviewForm } from "./interview-form"
import { InterviewResult } from "./interview-result"
import "./interview.css"

const storageKey = "vp:entrevista"

// Kept on the candidate's device so a reload does not lose the pass of a phone that can no longer rebook.
function readSavedBooking(): InterviewBooking | null {
  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey) ?? "null"
    ) as InterviewBooking | null
    return saved?.slot?.date && saved.slot.date >= getBusinessDate()
      ? saved
      : null
  } catch {
    return null
  }
}

export function InterviewPage() {
  const [booking, setBooking] = useState(readSavedBooking)

  function handleBooked(next: InterviewBooking) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      /* Private mode: the pass still shows and can be saved now. */
    }
    setBooking(next)
  }

  return (
    <div className="site-page interview-page">
      <a className="skip-link" href="#interview-content">
        Saltar al contenido
      </a>
      <PublicHeader currentPage="interview" />
      <main className="interview-main" id="interview-content" tabIndex={-1}>
        <div className="interview-layout page-container">
          <div className="interview-intro">
            <h1>Agendar entrevista</h1>
            {!booking && (
              <p>
                Elige día y hora, deja tus datos y guarda tu pase. Te esperamos
                en el Parque Industrial Querétaro.
              </p>
            )}
          </div>
          {booking ? (
            <InterviewResult booking={booking} />
          ) : (
            <InterviewForm onBooked={handleBooked} />
          )}
          <HiringDocuments open={Boolean(booking)} />
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}

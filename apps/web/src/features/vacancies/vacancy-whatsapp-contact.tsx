import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import {
  getVacancyWhatsAppUrl,
  recruitmentPhones,
} from "@/lib/recruitment-contact"
import { WhatsAppIcon } from "@/components/profile/whatsapp-icon"
import { vacancyWhatsAppCopy } from "./vacancy-whatsapp-copy"
import type { Vacancy } from "./vacancy-types"
import "./vacancy-whatsapp-contact.css"

type VacancyWhatsAppContactProps = {
  className: string
  vacancy: Pick<Vacancy, "title">
}

export function VacancyWhatsAppContact({
  className,
  vacancy,
}: VacancyWhatsAppContactProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger
        aria-label={vacancyWhatsAppCopy.triggerAriaLabel(vacancy.title)}
        className={className}
      >
        {vacancyWhatsAppCopy.triggerLabel}
      </DialogTrigger>
      <VacancyWhatsAppDialogContent
        onSelectContact={() => setOpen(false)}
        vacancy={vacancy}
      />
    </Dialog>
  )
}

type VacancyWhatsAppDialogProps = {
  onOpenChange: (open: boolean) => void
  open: boolean
  vacancy: Pick<Vacancy, "title">
}

export function VacancyWhatsAppDialog({
  onOpenChange,
  open,
  vacancy,
}: VacancyWhatsAppDialogProps) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <VacancyWhatsAppDialogContent
        onSelectContact={() => onOpenChange(false)}
        vacancy={vacancy}
      />
    </Dialog>
  )
}

type VacancyWhatsAppContactTriggerProps = {
  className: string
  onClick: () => void
  vacancy: Pick<Vacancy, "title">
}

export function VacancyWhatsAppContactTrigger({
  className,
  onClick,
  vacancy,
}: VacancyWhatsAppContactTriggerProps) {
  return (
    <button
      aria-label={vacancyWhatsAppCopy.triggerAriaLabel(vacancy.title)}
      className={className}
      onClick={onClick}
      type="button"
    >
      {vacancyWhatsAppCopy.triggerLabel}
    </button>
  )
}

function VacancyWhatsAppDialogContent({
  onSelectContact,
  vacancy,
}: {
  onSelectContact: () => void
  vacancy: Pick<Vacancy, "title">
}) {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{vacancyWhatsAppCopy.dialogTitle}</DialogTitle>
      </DialogHeader>
      <ul className="vacancy-whatsapp-options">
        {recruitmentPhones.map(({ number, whatsapp }) => (
          <li key={whatsapp}>
            <a
              aria-label={vacancyWhatsAppCopy.contactAriaLabel(number)}
              href={getVacancyWhatsAppUrl(vacancy, whatsapp)}
              onClick={onSelectContact}
              rel="noopener noreferrer"
              target="_blank"
            >
              <WhatsAppIcon className="vacancy-whatsapp-option-icon" />
              <span className="vacancy-whatsapp-option-copy">
                <span className="vacancy-whatsapp-option-label">
                  {vacancyWhatsAppCopy.contactLabel}
                </span>
                <span className="tabular-nums">{number}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </DialogContent>
  )
}

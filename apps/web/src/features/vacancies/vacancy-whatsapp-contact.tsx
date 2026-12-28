import { useSiteSettings } from "@/features/settings/site-settings-store"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { WhatsAppLink } from "@/components/whatsapp-link"
import { getVacancyWhatsAppMessage } from "@/lib/recruitment-contact"
import { vacancyWhatsAppCopy } from "./vacancy-whatsapp-copy"
import type { Vacancy } from "./vacancy-types"
import "./vacancy-whatsapp-contact.css"

type VacancyWhatsAppDialogProps = {
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  open: boolean
  vacancy: Pick<Vacancy, "title"> | null
}

export function VacancyWhatsAppDialog({
  onOpenChange,
  onOpenChangeComplete,
  open,
  vacancy,
}: VacancyWhatsAppDialogProps) {
  const { contact } = useSiteSettings()
  return (
    <Dialog
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      open={open && Boolean(vacancy)}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{vacancyWhatsAppCopy.dialogTitle}</DialogTitle>
          <DialogDescription>
            {vacancyWhatsAppCopy.dialogDescription}
          </DialogDescription>
        </DialogHeader>
        {vacancy && (
          <ul className="vacancy-whatsapp-options">
            {contact.phones.map(({ label, number, whatsapp }) => (
              <li key={whatsapp}>
                <WhatsAppLink
                  label={label}
                  message={getVacancyWhatsAppMessage(vacancy)}
                  number={number}
                  onClick={() => onOpenChange(false)}
                  whatsapp={whatsapp}
                />
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  )
}

import { WhatsAppIcon } from "@/components/profile/whatsapp-icon"
import {
  getWhatsAppUrl,
  type RecruitmentPhone,
} from "@/lib/recruitment-contact"
import { cn } from "@/lib/utils"
import "./whatsapp-link.css"

type WhatsAppLinkProps = {
  whatsapp: RecruitmentPhone["whatsapp"]
  number: string
  label: string
  message?: string
  onClick?: () => void
  className?: string
}

export function WhatsAppLink({
  whatsapp,
  number,
  label,
  message,
  onClick,
  className,
}: WhatsAppLinkProps) {
  return (
    <a
      aria-label={`Escribir por WhatsApp a ${label}, ${number} (se abre en otra ventana)`}
      className={cn("whatsapp-link", className)}
      href={getWhatsAppUrl(whatsapp, message)}
      onClick={onClick}
      rel="noopener noreferrer"
      target="_blank"
    >
      <WhatsAppIcon className="whatsapp-link-icon" />
      <span className="whatsapp-link-copy">
        <span className="whatsapp-link-label">WhatsApp · {label}</span>
        <span className="tabular-nums">{number}</span>
      </span>
    </a>
  )
}

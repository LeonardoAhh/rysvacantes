import { WhatsAppIcon } from "./whatsapp-icon"

export type ContactPhone = Readonly<{
  number: string
  whatsapp?: string
}>

function ContactPhoneLink({ number, whatsapp }: ContactPhone) {
  const phoneNumber = number.replace(/[^\d+]/g, "")
  const whatsappNumber = whatsapp?.replace(/\D/g, "")

  if (number.trim().toLowerCase() === "por definir") {
    return <span>{number}</span>
  }

  if (whatsappNumber) {
    return (
      <a
        aria-label={`Abrir WhatsApp con ${number}`}
        className="contact-profile-whatsapp-link"
        href={`https://wa.me/${whatsappNumber}`}
        rel="noopener noreferrer"
        target="_blank"
      >
        <WhatsAppIcon className="contact-profile-whatsapp-icon" />
        <span className="contact-profile-phone-copy">
          <span className="contact-profile-phone-hint">Abrir WhatsApp</span>
          <span className="tabular-nums">{number}</span>
        </span>
      </a>
    )
  }

  return phoneNumber ? (
    <a className="contact-profile-tel-link tabular-nums" href={`tel:${phoneNumber}`}>
      {number}
    </a>
  ) : (
    <span>{number}</span>
  )
}

export function ContactPhoneRow({
  phones,
}: {
  phones: readonly ContactPhone[]
}) {
  const numbers = phones.filter(({ number }) => number.trim() !== "")

  return (
    <div className="contact-profile-field contact-profile-phone-field">
      <dt className="contact-profile-label">WhatsApp y teléfono</dt>
      <dd className="contact-profile-value contact-profile-phone-list">
        {numbers.length > 0 ? (
          <ul className="contact-profile-phones">
            {numbers.map((phone, index) => (
              <li key={`${phone.number}-${index}`}>
                <ContactPhoneLink {...phone} />
              </li>
            ))}
          </ul>
        ) : (
          <span>Por definir</span>
        )}
      </dd>
    </div>
  )
}

import { WhatsAppLink } from "@/components/whatsapp-link"
import type { RecruitmentPhone } from "@/lib/recruitment-contact"
import { isPending, pendingLabel } from "@/lib/text"

export type ContactPhone = RecruitmentPhone

export function ContactPhoneRow({
  phones,
}: {
  phones: readonly ContactPhone[]
}) {
  const validPhones = phones.filter(({ number }) => !isPending(number))

  return (
    <div className="contact-profile-field contact-profile-phone-field">
      <dt className="contact-profile-label">WhatsApp</dt>
      <dd className="contact-profile-value contact-profile-phone-list">
        {validPhones.length > 0 ? (
          <ul className="contact-profile-phones">
            {validPhones.map((phone) => (
              <li key={phone.whatsapp}>
                <WhatsAppLink
                  label={phone.label}
                  number={phone.number}
                  whatsapp={phone.whatsapp}
                />
              </li>
            ))}
          </ul>
        ) : (
          <span>{pendingLabel}</span>
        )}
      </dd>
    </div>
  )
}

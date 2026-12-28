import { useId, type ComponentPropsWithoutRef } from "react"
import { isPending } from "@/lib/text"
import { cn } from "@/lib/utils"
import { ContactPhoneRow, type ContactPhone } from "./contact-phone-row"
import "./contact-profile-card.css"

type ContactField = Readonly<{
  label: string
  value: string
  href?: string
  external?: boolean
}>

export type ContactProfileCardProps = Readonly<
  {
    name: string
    title: string
    email: string
    phones: readonly ContactPhone[]
    location: string
    locationHref?: string
  } & ComponentPropsWithoutRef<"article">
>

function ContactFieldRow({ label, value, href, external }: ContactField) {
  return (
    <div className="contact-profile-field">
      <dt className="contact-profile-label">{label}</dt>
      <dd className="contact-profile-value">
        {href && !isPending(value) ? (
          <a
            aria-label={
              external ? `${value} (se abre en otra ventana)` : undefined
            }
            className="text-link"
            href={href}
            rel={external ? "noopener noreferrer" : undefined}
            target={external ? "_blank" : undefined}
          >
            {value}
          </a>
        ) : (
          <span>{value}</span>
        )}
      </dd>
    </div>
  )
}

export function ContactProfileCard({
  className,
  name,
  title,
  email,
  phones,
  location,
  locationHref,
  ...props
}: ContactProfileCardProps) {
  const headingId = useId()
  const emailHref = !isPending(email) ? `mailto:${email}` : undefined

  return (
    <article
      aria-labelledby={headingId}
      className={cn("surface-card contact-profile-card", className)}
      data-slot="contact-profile-card"
      {...props}
    >
      <h2 className="contact-profile-name" id={headingId}>
        {name}
      </h2>
      <p className="contact-profile-title">{title}</p>

      <dl className="contact-profile-fields">
        <ContactPhoneRow phones={phones} />
        <ContactFieldRow href={emailHref} label="Correo" value={email} />
        <ContactFieldRow
          external
          href={locationHref}
          label="Ubicación"
          value={location}
        />
      </dl>
    </article>
  )
}

import type { ComponentPropsWithoutRef } from "react"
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
    name?: string
    title?: string
    email?: string
    phone?: string
    phones?: readonly ContactPhone[]
    location?: string
    locationHref?: string
    website?: string
    websiteHref?: string
  } & ComponentPropsWithoutRef<"article">
>

function isPending(value: string) {
  return value.trim().toLowerCase() === "por definir"
}

function ContactFieldRow({ label, value, href, external }: ContactField) {
  return (
    <div className="contact-profile-field">
      <dt className="contact-profile-label">{label}</dt>
      <dd className="contact-profile-value">
        {href && !isPending(value) ? (
          <a
            className="contact-profile-link"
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
  name = "Por definir",
  title = "Información de contacto",
  email = "Por definir",
  phone = "Por definir",
  phones,
  location = "Por definir",
  locationHref,
  website,
  websiteHref,
  ...props
}: ContactProfileCardProps) {
  const emailHref = !isPending(email) ? `mailto:${email}` : undefined
  const contactPhones = phones ?? [{ number: phone }]

  return (
    <article
      aria-label="Información de contacto"
      className={cn("contact-profile-card", className)}
      data-slot="contact-profile-card"
      {...props}
    >
      <h2 className="contact-profile-name">{name}</h2>
      <p className="contact-profile-title">{title}</p>

      <dl className="contact-profile-fields">
        <ContactPhoneRow phones={contactPhones} />
        <ContactFieldRow href={emailHref} label="Correo" value={email} />
        <ContactFieldRow
          external
          href={locationHref}
          label="Ubicación"
          value={location}
        />
        {website ? (
          <ContactFieldRow
            external
            href={websiteHref}
            label="Sitio web"
            value={website}
          />
        ) : null}
      </dl>
    </article>
  )
}

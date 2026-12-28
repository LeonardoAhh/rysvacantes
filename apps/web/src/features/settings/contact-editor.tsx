import { Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { whatsappFromNumber } from "@/lib/recruitment-contact"
import { useSettingDraft } from "./settings-draft"
import { moveItem, SettingsRowMenu } from "./settings-list-editor"
import type { ContactSettings } from "./site-settings-types"

const maxPhones = 4

function prepare(draft: ContactSettings): ContactSettings {
  return {
    email: draft.email.trim().toLocaleLowerCase("es-MX"),
    phones: draft.phones
      .map((phone) => ({
        label: phone.label.replace(/\s+/g, " ").trim(),
        number: phone.number.replace(/\s+/g, " ").trim(),
        whatsapp: whatsappFromNumber(phone.number) ?? "",
      }))
      .filter((phone) => phone.label || phone.number),
  }
}

function validate(draft: ContactSettings) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email))
    return "Escribe un correo válido, por ejemplo reclutamiento@empresa.com."
  if (draft.phones.length === 0) return "Agrega al menos una línea de WhatsApp."
  for (const [index, phone] of draft.phones.entries()) {
    if (!phone.label) return `Línea ${index + 1}: escribe un nombre.`
    if (!phone.whatsapp)
      return `${phone.label}: el número debe tener 10 dígitos.`
  }
  return null
}

export function ContactEditor() {
  const { draft, update, bar } = useSettingDraft("contact", validate, prepare)

  function setPhone(index: number, field: "label" | "number", value: string) {
    update({
      ...draft,
      phones: draft.phones.map((phone, position) =>
        position === index ? { ...phone, [field]: value } : phone
      ),
    })
  }

  return (
    <div className="settings-panel">
      <p className="settings-hint">
        Aparece en Contacto, en cada vacante, en las rutas de transporte y en el
        aviso de privacidad.
      </p>
      <div className="settings-field">
        <Label htmlFor="settings-email">Correo de Reclutamiento</Label>
        <Input
          autoComplete="email"
          id="settings-email"
          inputMode="email"
          maxLength={120}
          onChange={(event) => update({ ...draft, email: event.target.value })}
          type="email"
          value={draft.email}
        />
      </div>

      <fieldset className="settings-group">
        <legend>Líneas de WhatsApp</legend>
        <ol className="settings-cards">
          {draft.phones.map((phone, index) => (
            <li className="settings-card settings-card-row" key={index}>
              <div className="settings-card-fields">
                <div className="settings-field">
                  <Label htmlFor={`settings-phone-label-${index}`}>
                    Nombre
                  </Label>
                  <Input
                    id={`settings-phone-label-${index}`}
                    maxLength={40}
                    onChange={(event) =>
                      setPhone(index, "label", event.target.value)
                    }
                    placeholder="Línea 1"
                    value={phone.label}
                  />
                </div>
                <div className="settings-field">
                  <Label htmlFor={`settings-phone-number-${index}`}>
                    Número a 10 dígitos
                  </Label>
                  <Input
                    autoComplete="tel-national"
                    id={`settings-phone-number-${index}`}
                    inputMode="tel"
                    maxLength={16}
                    onChange={(event) =>
                      setPhone(index, "number", event.target.value)
                    }
                    placeholder="442 509 5534"
                    type="tel"
                    value={phone.number}
                  />
                </div>
              </div>
              <SettingsRowMenu
                count={draft.phones.length}
                index={index}
                label={phone.label || `línea ${index + 1}`}
                onMove={(to) =>
                  update({
                    ...draft,
                    phones: moveItem(draft.phones, index, to),
                  })
                }
                onRemove={() =>
                  update({
                    ...draft,
                    phones: draft.phones.filter(
                      (_, position) => position !== index
                    ),
                  })
                }
              />
            </li>
          ))}
        </ol>
        {draft.phones.length < maxPhones && (
          <Button
            onClick={() =>
              update({
                ...draft,
                phones: [
                  ...draft.phones,
                  {
                    label: `Línea ${draft.phones.length + 1}`,
                    number: "",
                    whatsapp: "",
                  },
                ],
              })
            }
            size="lg"
            type="button"
            variant="outline"
          >
            <Plus aria-hidden="true" />
            Agregar línea
          </Button>
        )}
      </fieldset>
      {bar}
    </div>
  )
}

import { useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { saveSiteSetting, useSiteSettings } from "./site-settings-store"
import type { SiteSettingKey, SiteSettings } from "./site-settings-types"

type SaveStatus =
  | { type: "idle" }
  | { type: "saving" }
  | { type: "saved" }
  | { type: "error"; message: string }

/** Local copy of one settings block: edit freely, then save or discard. */
export function useSettingDraft<Key extends SiteSettingKey>(
  key: Key,
  validate: (draft: SiteSettings[Key]) => string | null,
  prepare: (draft: SiteSettings[Key]) => SiteSettings[Key] = (draft) => draft
) {
  const saved = useSiteSettings()[key]
  const [base, setBase] = useState(saved)
  const [draft, setDraft] = useState(saved)
  const [status, setStatus] = useState<SaveStatus>({ type: "idle" })
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)

  // Fresh data from Supabase replaces the draft only while it is untouched.
  if (base !== saved) {
    setBase(saved)
    if (JSON.stringify(draft) === JSON.stringify(base)) setDraft(saved)
  }

  function update(next: SiteSettings[Key]) {
    setDraft(next)
    if (status.type !== "saving") setStatus({ type: "idle" })
  }

  async function save() {
    const value = prepare(draft)
    const problem = validate(value)
    if (problem) {
      setStatus({ type: "error", message: problem })
      return
    }
    setStatus({ type: "saving" })
    try {
      await saveSiteSetting(key, value)
      setDraft(value)
      setStatus({ type: "saved" })
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "No se pudo guardar.",
      })
    }
  }

  const bar = (
    <SettingsSaveBar
      dirty={dirty}
      onDiscard={() => update(saved)}
      onSave={() => void save()}
      status={status}
    />
  )

  return { draft, update, bar }
}

function SettingsSaveBar({
  dirty,
  status,
  onSave,
  onDiscard,
}: {
  dirty: boolean
  status: SaveStatus
  onSave: () => void
  onDiscard: () => void
}) {
  const saving = status.type === "saving"
  return (
    <div className="settings-save-bar">
      <p
        aria-live="polite"
        className="settings-save-status"
        data-tone={status.type === "error" ? "error" : undefined}
        role={status.type === "error" ? "alert" : "status"}
      >
        {status.type === "error"
          ? status.message
          : status.type === "saved"
            ? "Cambios guardados. Ya se ven en el sitio."
            : dirty
              ? "Tienes cambios sin guardar."
              : "Sin cambios pendientes."}
      </p>
      <div className="settings-save-actions">
        {dirty && (
          <Button
            disabled={saving}
            onClick={onDiscard}
            size="lg"
            type="button"
            variant="outline"
          >
            Descartar
          </Button>
        )}
        <Button
          aria-busy={saving}
          disabled={!dirty || saving}
          onClick={onSave}
          size="lg"
          type="button"
        >
          {saving && <Spinner aria-hidden="true" />}
          Guardar cambios
        </Button>
      </div>
    </div>
  )
}

/** Collapsed by default so long settings stay scannable on a phone. */
export function SettingsSection({
  title,
  meta,
  defaultOpen = false,
  children,
}: {
  title: string
  meta?: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  return (
    <details className="settings-section" open={defaultOpen || undefined}>
      <summary>
        <span className="settings-section-title">{title}</span>
        {meta && <span className="settings-section-meta">{meta}</span>}
        <ChevronDown aria-hidden="true" />
      </summary>
      <div className="settings-section-body">{children}</div>
    </details>
  )
}

/** First problem found in a list of plain text items, or null. */
export function listProblem(label: string, items: readonly string[]) {
  if (items.length === 0) return `${label}: agrega al menos una opción.`
  const seen = new Set<string>()
  for (const item of items) {
    if (!item) return `${label}: hay un renglón vacío.`
    if (item.length > 120)
      return `${label}: «${item.slice(0, 20)}…» es muy largo.`
    const key = item.toLocaleLowerCase("es-MX")
    if (seen.has(key)) return `${label}: «${item}» está repetido.`
    seen.add(key)
  }
  return null
}

/** Trims every item and drops empty rows left by "Agregar". */
export const trimList = (items: readonly string[]) =>
  items.map((item) => item.replace(/\s+/g, " ").trim()).filter(Boolean)

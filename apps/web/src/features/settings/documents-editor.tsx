import { listProblem, trimList, useSettingDraft } from "./settings-draft"
import { SettingsListEditor } from "./settings-list-editor"
import type { DocumentSettings } from "./site-settings-types"

const prepare = (draft: DocumentSettings): DocumentSettings => ({
  originals: trimList(draft.originals),
  copies: trimList(draft.copies),
})

const validate = (draft: DocumentSettings) =>
  listProblem("Originales", draft.originals) ??
  listProblem("Copias", draft.copies)

export function DocumentsEditor() {
  const { draft, update, bar } = useSettingDraft("documents", validate, prepare)

  return (
    <div className="settings-panel">
      <p className="settings-hint">
        Lista que ve la persona al agendar su entrevista, en «Documentos para tu
        contratación».
      </p>
      <fieldset className="settings-group">
        <legend>Original</legend>
        <SettingsListEditor
          itemLabel="documento"
          items={draft.originals}
          label="Originales"
          onChange={(originals) => update({ ...draft, originals })}
        />
      </fieldset>
      <fieldset className="settings-group">
        <legend>Copia de</legend>
        <SettingsListEditor
          itemLabel="documento"
          items={draft.copies}
          label="Copias"
          onChange={(copies) => update({ ...draft, copies })}
        />
      </fieldset>
      {bar}
    </div>
  )
}

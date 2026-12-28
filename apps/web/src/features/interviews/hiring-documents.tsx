import { ChevronDown } from "lucide-react"
import { useSiteSettings } from "@/features/settings/site-settings-store"

export function HiringDocuments({ open }: { open: boolean }) {
  const { documents } = useSiteSettings()
  return (
    <details className="hiring-documents" open={open || undefined}>
      <summary>
        <span>Documentos para tu contratación</span>
        <ChevronDown aria-hidden="true" />
      </summary>
      <div className="hiring-documents-body">
        <p>Si te contratamos, te los pediremos para tu ingreso.</p>
        <h3>Original</h3>
        <ul>
          {documents.originals.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h3>Copia de</h3>
        <ul>
          {documents.copies.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </details>
  )
}

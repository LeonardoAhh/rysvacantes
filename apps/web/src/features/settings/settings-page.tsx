import { useState } from "react"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { AdminSidebar } from "@/components/admin-sidebar"
import { routes } from "@/lib/routes"
import { CatalogsEditor } from "./catalogs-editor"
import { ContactEditor } from "./contact-editor"
import { DocumentsEditor } from "./documents-editor"
import { InterviewRulesEditor } from "./interview-rules-editor"
import { TransportEditor } from "./transport-editor"
import "./settings.css"

const tabs = [
  { value: "catalogs", label: "Catálogos", Editor: CatalogsEditor },
  { value: "contact", label: "Contacto", Editor: ContactEditor },
  { value: "transport", label: "Transporte", Editor: TransportEditor },
  { value: "documents", label: "Documentos", Editor: DocumentsEditor },
  { value: "interviews", label: "Entrevistas", Editor: InterviewRulesEditor },
] as const

type TabValue = (typeof tabs)[number]["value"]

export function SettingsPage() {
  const [tab, setTab] = useState<TabValue>("catalogs")

  return (
    <div className="settings-page">
      <a className="skip-link" href="#settings-content">
        Saltar al contenido
      </a>
      <div className="admin-layout">
        <AdminSidebar activePath={routes.settings} />
        <main
          className="admin-content settings-content"
          id="settings-content"
          tabIndex={-1}
        >
          <div className="settings-intro">
            <h1>Configuración del sitio</h1>
            <p>
              Lo que guardes aquí se ve de inmediato en las páginas públicas.
            </p>
          </div>
          <Tabs
            className="settings-tabs"
            onValueChange={(value) => {
              const next = tabs.find((item) => item.value === value)
              if (next) setTab(next.value)
            }}
            value={tab}
          >
            <TabsList
              aria-label="Secciones de configuración"
              className="settings-tabs-list"
              variant="line"
            >
              {tabs.map(({ value, label }) => (
                <TabsTrigger key={value} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {/* keepMounted: switching tabs must not throw away unsaved edits. */}
            {tabs.map(({ value, Editor }) => (
              <TabsContent keepMounted key={value} value={value}>
                <Editor />
              </TabsContent>
            ))}
          </Tabs>
        </main>
      </div>
    </div>
  )
}

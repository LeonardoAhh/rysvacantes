import { routes } from "@/lib/routes"
import "./public-footer.css"

// Navigation, address and contact already live in the header, Empresa and Contacto; the footer only
// carries what no other page shows: the privacy notice, reachable from every page.
export function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer-inner page-container">
        <p className="tabular-nums">© {new Date().getFullYear()} ViñoPlastic</p>
        <a className="public-footer-link" href={routes.privacy}>
          Aviso de privacidad
        </a>
      </div>
    </footer>
  )
}

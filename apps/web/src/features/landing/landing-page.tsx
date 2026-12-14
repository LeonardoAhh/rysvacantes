import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import "@/components/public-page-shell.css"
import { HeroSection } from "./hero-section"
import { VacancyPreview } from "./vacancy-preview"
import { ResponsibleHiringNotice } from "./responsible-hiring-notice"
import "./landing-page.css"

export function LandingPage() {
  return (
    <div className="site-page landing-page">
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <PublicHeader currentPage="home" />
      <main className="landing-main" id="main-content" tabIndex={-1}>
        <HeroSection />
        <VacancyPreview />
        <ResponsibleHiringNotice />
      </main>
      <PublicFooter />
    </div>
  )
}

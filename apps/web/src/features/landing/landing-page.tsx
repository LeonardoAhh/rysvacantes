import { PageBackground } from "@workspace/ui/components/page-background"
import { PublicFooter } from "@/components/public-footer"
import "@/components/public-page-shell.css"
import { LandingHeader } from "./landing-header"
import { HeroSection } from "./hero-section"
import { VacancyPreview } from "./vacancy-preview"
import { ResponsibleHiringNotice } from "./responsible-hiring-notice"
import "./landing-page.css"

export function LandingPage() {
  return (
    <div className="site-page landing-page" id="home">
      <PageBackground />
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <LandingHeader currentPage="home" />
      <main className="landing-main" id="main-content" tabIndex={-1}>
        <HeroSection />
        <VacancyPreview />
        <ResponsibleHiringNotice />
      </main>
      <PublicFooter />
    </div>
  )
}

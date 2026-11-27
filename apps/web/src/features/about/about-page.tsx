import { PageBackground } from "@workspace/ui/components/page-background"
import { PublicFooter } from "@/components/public-footer"
import "@/components/public-page-shell.css"
import { LandingHeader } from "@/features/landing/landing-header"
import { AboutLocation } from "./about-location"
import {
  AboutIntroduction,
  AboutProducts,
  AboutPurpose,
  AboutQuality,
  AboutServices,
} from "./about-sections"
import "./about.css"

export function AboutPage() {
  return (
    <div className="site-page about-page">
      <PageBackground />
      <a className="skip-link" href="#about-content">
        Saltar al contenido
      </a>
      <LandingHeader currentPage="about" />
      <main id="about-content" tabIndex={-1}>
        <AboutIntroduction />
        <AboutServices />
        <AboutPurpose />
        <AboutProducts />
        <AboutQuality />
        <AboutLocation />
      </main>
      <PublicFooter />
    </div>
  )
}

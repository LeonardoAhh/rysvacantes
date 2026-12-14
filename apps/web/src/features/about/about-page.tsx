import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import "@/components/public-page-shell.css"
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
      <a className="skip-link" href="#about-content">
        Saltar al contenido
      </a>
      <PublicHeader currentPage="about" />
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

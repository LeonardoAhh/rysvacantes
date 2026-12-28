import { Check } from "lucide-react"
import { buttonVariants } from "@workspace/ui/components/button"
import { MotionReveal } from "@/components/motion-reveal"
import { routes } from "@/lib/routes"
import {
  aboutCopy,
  aboutImages,
  qualityBenefits,
  sectors,
  services,
  values,
} from "./about-content"
import { AboutClients } from "./about-clients"

export function AboutIntroduction() {
  return (
    <section
      aria-labelledby="about-title"
      className="about-intro page-container"
      id="about-intro"
    >
      <div className="about-intro-copy">
        <h1 id="about-title" tabIndex={-1}>
          {aboutCopy.intro.title}
        </h1>
        <nav aria-label="Secciones de Empresa" className="about-anchors">
          {aboutCopy.anchors.map((anchor) => (
            <a
              className="about-anchor-link"
              href={anchor.href}
              key={anchor.href}
            >
              {anchor.label}
            </a>
          ))}
        </nav>
        <p className="about-lead">{aboutCopy.intro.lead}</p>
        <p className="about-supporting">{aboutCopy.intro.supporting}</p>
        <div className="public-action-row">
          <a
            className={buttonVariants({ variant: "default" })}
            href={routes.vacancies}
          >
            Ver vacantes
          </a>
          <a
            className={buttonVariants({ variant: "brandOutline" })}
            href="#services"
          >
            Ver servicios
          </a>
        </div>
      </div>

      <figure className="about-hero-image">
        <img
          alt="Instalaciones y operación industrial de ViñoPlastic"
          decoding="async"
          fetchPriority="high"
          height={aboutImages.company.height}
          src={aboutImages.company.src}
          width={aboutImages.company.width}
        />
      </figure>
    </section>
  )
}

export function AboutServices() {
  return (
    <section
      aria-labelledby="services-title"
      className="about-section"
      id="services"
    >
      <MotionReveal className="page-container about-split">
        <div className="about-section-copy">
          <h2 id="services-title" tabIndex={-1}>
            {aboutCopy.services.title}
          </h2>
          <p>{aboutCopy.services.description}</p>
          <ul className="about-service-list">
            {services.map((service) => (
              <li key={service}>
                <Check aria-hidden="true" />
                <span>{service}</span>
              </li>
            ))}
          </ul>
          <p className="about-detail">{aboutCopy.services.equipment}</p>
        </div>
        <figure className="about-service-image">
          <img
            alt="Procesos de inyección y manufactura en ViñoPlastic"
            decoding="async"
            height={aboutImages.services.height}
            loading="lazy"
            src={aboutImages.services.src}
            width={aboutImages.services.width}
          />
        </figure>
      </MotionReveal>
    </section>
  )
}

export function AboutPurpose() {
  return (
    <section
      aria-labelledby="purpose-title"
      className="about-section about-surface-band"
      id="purpose"
    >
      <MotionReveal className="page-container about-stack">
        <h2 id="purpose-title" tabIndex={-1}>
          {aboutCopy.purpose.title}
        </h2>
        <div className="about-purpose-grid">
          <article className="surface-card about-card">
            <h3>Misión</h3>
            <p>{aboutCopy.purpose.mission}</p>
          </article>
          <article className="surface-card about-card">
            <h3>Visión</h3>
            <p>{aboutCopy.purpose.vision}</p>
          </article>
        </div>
        <div className="about-values">
          <h3>Valores</h3>
          <ul>
            {values.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        </div>
      </MotionReveal>
    </section>
  )
}

export function AboutProducts() {
  return (
    <section
      aria-labelledby="products-title"
      className="about-section"
      id="products"
    >
      <MotionReveal className="page-container about-stack">
        <div className="about-section-heading">
          <h2 id="products-title" tabIndex={-1}>
            {aboutCopy.products.title}
          </h2>
          <p>{aboutCopy.products.description}</p>
        </div>
        <ul className="about-sector-list">
          {sectors.map((sector) => (
            <li key={sector}>{sector}</li>
          ))}
        </ul>
        <AboutClients />
      </MotionReveal>
    </section>
  )
}

export function AboutQuality() {
  return (
    <section
      aria-labelledby="quality-title"
      className="about-section about-surface-band"
      id="quality"
    >
      <MotionReveal className="page-container about-quality-grid">
        <div className="about-section-copy">
          <h2 id="quality-title" tabIndex={-1}>
            {aboutCopy.quality.title}
          </h2>
          <p>{aboutCopy.quality.description}</p>
        </div>
        <div className="surface-card about-card about-quality-card">
          <h3>{aboutCopy.quality.cardTitle}</h3>
          <ul>
            {qualityBenefits.map((benefit) => (
              <li key={benefit}>
                <Check aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </MotionReveal>
    </section>
  )
}

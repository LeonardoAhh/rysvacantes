import { Check } from "lucide-react"
import { routes } from "@/lib/routes"
import {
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
          Conócenos
        </h1>
        <p className="about-lead">
          Desde 1970 transformamos plásticos mediante inyección para atender las
          necesidades de la industria nacional e internacional.
        </p>
        <p className="about-supporting">
          Conoce nuestros procesos, los sectores a los que llegamos y los
          valores que orientan nuestro trabajo en planta.
        </p>
        <div className="about-actions">
          <a className="public-primary-cta" href={routes.vacancies}>
            Ver vacantes
          </a>
          <a className="public-outline-cta" href="#services">
            Ver servicios
          </a>
        </div>
      </div>

      <figure className="about-hero-image">
        <img
          alt="Instalaciones y operación industrial de ViñoPlastic"
          decoding="async"
          fetchPriority="high"
          height={600}
          src={aboutImages.company}
          width={800}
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
      <div className="page-container about-split">
        <div className="about-section-copy">
          <h2 id="services-title" tabIndex={-1}>
            Capacidad para cada proceso
          </h2>
          <p>
            Nuestro trabajo abarca la inyección de plástico, el decorado, los
            subensambles y el desarrollo de moldes.
          </p>
          <ul className="about-service-list">
            {services.map((service) => (
              <li key={service}>
                <Check aria-hidden="true" />
                <span>{service}</span>
              </li>
            ))}
          </ul>
          <p className="about-detail">
            Para estos procesos se emplean máquinas de inyección, secadores,
            cargadores, montacargas, termorreguladores, enfriadores,
            controladores de colada caliente, molinos y pigmentadoras.
          </p>
        </div>
        <figure className="about-service-image">
          <img
            alt="Procesos de inyección y manufactura en ViñoPlastic"
            decoding="async"
            height={600}
            loading="lazy"
            src={aboutImages.services}
            width={600}
          />
        </figure>
      </div>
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
      <div className="page-container about-stack">
        <h2 id="purpose-title" tabIndex={-1}>
          Misión, visión y valores
        </h2>
        <div className="about-purpose-grid">
          <article className="about-card">
            <h3>Misión</h3>
            <p>
              Satisfacer las necesidades de nuestros clientes con excelencia,
              proporcionando soluciones integrales e innovadoras.
            </p>
          </article>
          <article className="about-card">
            <h3>Visión</h3>
            <p>
              Ser reconocidos como líderes en la inyección de plástico y la
              mejor alternativa para nuestros clientes, con una participación
              creciente.
            </p>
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
      </div>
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
      <div className="page-container about-stack">
        <div className="about-section-heading">
          <h2 id="products-title" tabIndex={-1}>
            Piezas para distintas industrias
          </h2>
          <p>
            Las piezas de plástico inyectado que producimos se utilizan en
            diversos sectores.
          </p>
        </div>
        <ul className="about-sector-list">
          {sectors.map((sector) => (
            <li key={sector}>{sector}</li>
          ))}
        </ul>
        <AboutClients />
      </div>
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
      <div className="page-container about-quality-grid">
        <div className="about-section-copy">
          <h2 id="quality-title" tabIndex={-1}>
            Procesos orientados a la calidad
          </h2>
          <p>
            Buscamos mejorar nuestros productos y procesos para responder a las
            necesidades de cada proyecto con calidad y eficiencia.
          </p>
        </div>
        <div className="about-card about-quality-card">
          <h3>Nuestro enfoque</h3>
          <ul>
            {qualityBenefits.map((benefit) => (
              <li key={benefit}>
                <Check aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

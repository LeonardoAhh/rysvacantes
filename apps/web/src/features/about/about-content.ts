export const aboutCopy = {
  intro: {
    title: "Conócenos",
    lead: "Desde 1970 transformamos plásticos mediante inyección para atender las necesidades de la industria nacional e internacional.",
    supporting:
      "Conoce nuestros procesos, los sectores a los que llegamos y los valores que orientan nuestro trabajo en planta.",
  },
  anchors: [
    { href: "#services", label: "Servicios" },
    { href: "#purpose", label: "Valores" },
    { href: "#products", label: "Industrias" },
    { href: "#quality", label: "Calidad" },
    { href: "#location", label: "Ubicación" },
  ],
  services: {
    title: "Capacidad para cada proceso",
    description:
      "Nuestro trabajo abarca la inyección de plástico, el decorado, los subensambles y el desarrollo de moldes.",
    equipment:
      "Para estos procesos se emplean máquinas de inyección, secadores, cargadores, montacargas, termorreguladores, enfriadores, controladores de colada caliente, molinos y pigmentadoras.",
  },
  purpose: {
    title: "Misión, visión y valores",
    mission:
      "Satisfacer las necesidades de nuestros clientes con excelencia, proporcionando soluciones integrales e innovadoras.",
    vision:
      "Ser reconocidos como líderes en la inyección de plástico y la mejor alternativa para nuestros clientes, con una participación creciente.",
  },
  products: {
    title: "Piezas para distintas industrias",
    description:
      "Las piezas de plástico inyectado que producimos se utilizan en diversos sectores.",
  },
  quality: {
    title: "Procesos orientados a la calidad",
    description:
      "Buscamos mejorar nuestros productos y procesos para responder a las necesidades de cada proyecto con calidad y eficiencia.",
    cardTitle: "Nuestro enfoque",
  },
} as const

export const aboutImages = {
  company: {
    src: "/images/about/empresa.jpg",
    width: 500,
    height: 588,
  },
  services: {
    src: "/images/about/servicios.jpg",
    width: 500,
    height: 834,
  },
} as const

export const services = [
  "Maquila de inyección de 20 a 1,000 toneladas",
  "Decorado mediante tampografía, estampado en caliente, serigrafía y cromado",
  "Subensambles",
  "Diseño, fabricación y mantenimiento de moldes de inyección",
] as const

export const sectors = [
  "Automotriz",
  "Electrodomésticos",
  "Electrónico",
  "Juguetes",
  "Enseres domésticos",
] as const

export const values = [
  "Compromiso",
  "Puntualidad",
  "Respeto",
  "Humildad",
  "Honradez",
  "Disciplina",
] as const

export const qualityBenefits = [
  "Procesos claros y eficientes",
  "Mejora de productos y procesos",
  "Prevención de problemas de calidad",
] as const

export const clientLogos = [
  {
    name: "Bos Automotive",
    image: "/images/about/bos-automotive.png",
    // Dark ink: shown reversed (white) on the dark theme.
    invertOnDark: true,
    width: 100,
    height: 100,
  },
  {
    name: "Kasai Mexicana",
    image: "/images/about/kasai-mexicana.png",
    width: 200,
    height: 126,
  },
  {
    name: "Hella",
    image: "/images/about/hella.png",
    width: 200,
    height: 148,
  },
  {
    name: "Kostal Mexicana",
    image: "/images/about/kostal-mexicana.png",
    // Dark ink: shown reversed (white) on the dark theme.
    invertOnDark: true,
    width: 200,
    height: 59,
  },
  {
    name: "TI Group Automotive",
    image: "/images/about/ti-group-automotive.png",
    // Dark ink: shown reversed (white) on the dark theme.
    invertOnDark: true,
    width: 200,
    height: 84,
  },
  {
    name: "Valeo",
    image: "/images/about/valeo.png",
    width: 200,
    height: 87,
  },
] as const

# design.md: Sistema de diseño de ViñoPlastic

Fuente de verdad visual del sitio de reclutamiento y panel de vacantes de ViñoPlastic. Todo color, tamaño, peso, espacio y radio que use la interfaz sale exclusivamente de `packages/ui/src/styles/tokens.css`. Si un valor no existe como token, se aprueba y documenta aquí antes de usarlo.

Dial: ENERGY 1 / RHYTHM 2 / MOTION 2

## 1. Principios de diseño

1. **Claridad operativa primero.** Una persona que busca empleo desde su teléfono debe ver vacantes, sueldo, transporte y contacto en pocos segundos, sin adorno innecesario.
2. **Mobile-first real.** La interfaz se construye desde `320 px` hacia arriba; las media queries solo amplían con `min-width` cuando el contenido pide más columnas.
3. **Contraste alto garantizado.** Todo texto cumple **>= 8.1:1** contra su fondo (superando WCAG 2.2 AA). Todo borde, ícono significativo o foco cumple **>= 3:1**.
4. **Plano, sobrio y sin ruido.** Sin sombras ni degradados en la interfaz; la jerarquía se construye con superficie, borde de 1 px, espacio y escala tipográfica.
5. **Contenido real y honesto.** Vacantes, rutas, horarios, ubicación y contacto salen de Supabase o de los módulos de configuración en `apps/web/src/lib/`, nunca inventados en componentes.
6. **Sin bucles de animación.** Escala cerrada de movimiento (`--duration-instant: 80 ms`, `--duration-fast: 160 ms`, `--duration-base: 240 ms`, `--stagger: 50 ms`) ligada a interacción o entrada puntual, respetando siempre `prefers-reduced-motion`.

## 2. Color: máximo 5 familias

La paleta activa se limita estrictamente a **5 familias de color**:

| Familia | Tokens base | Uso permitido |
| --- | --- | --- |
| **1. Neutro** | `--color-canvas` (`#ffffff`), `--color-surface` (`#f3f3f3`), `--color-ink` (`#141414`), `--color-text-muted` (`#444444`), `--color-border-strong` (`#707070`), `--color-hairline` (`#d9d9d9`), `--color-inverse-bg` (`#141414`), `--color-on-inverse` (`#ffffff`), `--color-on-inverse-muted` (`#e0e0e0`) | Lienzo, superficies elevadas planas, texto principal/secundario, bordes, divisores y pie de página |
| **2. Marca** | `--color-brand` (`#103672`), `--color-brand-hover` (`#0b2a5e`), `--color-brand-active` (`#081f47`), `--color-brand-tint` (`#e8eef8`), `--color-on-brand` (`#ffffff`) | Acento único: botón principal, palabra clave de marca, enlaces, estado activo y selección |
| **3. Error** | `--color-error` (`#7f1d1d`), `--color-error-tint` (`#fdecec`) | Errores de formulario, alertas críticas y acciones destructivas (con texto e ícono) |
| **4. Éxito** | `--color-success` (`#0f4526`), `--color-success-tint` (`#e8f5ec`) | Confirmaciones y estado publicado (con texto e ícono) |
| **5. Aviso** | `--color-warning` (`#5c3b00`), `--color-warning-tint` (`#fff4d6`) | Advertencias y estado pausado (con texto e ícono) |

### Tabla de contraste verificada (WCAG 2.x)

| Texto / elemento | Fondo | Ratio | Cumple |
| --- | --- | --- | --- |
| `--color-ink` (`#141414`) | `--color-canvas` (`#ffffff`) | 18.43:1 | Sí (>= 8.1) |
| `--color-text-muted` (`#444444`) | `--color-canvas` (`#ffffff`) | 9.74:1 | Sí (>= 8.1) |
| `--color-text-muted` (`#444444`) | `--color-surface` (`#f3f3f3`) | 8.76:1 | Sí (>= 8.1) |
| `--color-brand` (`#103672`) | `--color-canvas` (`#ffffff`) | 11.73:1 | Sí (>= 8.1) |
| `--color-brand` (`#103672`) | `--color-surface` (`#f3f3f3`) | 10.55:1 | Sí (>= 8.1) |
| `--color-brand` (`#103672`) | `--color-brand-tint` (`#e8eef8`) | 9.98:1 | Sí (>= 8.1) |
| `--color-on-brand` (`#ffffff`) | `--color-brand` (`#103672`) | 11.73:1 | Sí (>= 8.1) |
| `--color-on-brand` (`#ffffff`) | `--color-brand-hover` (`#0b2a5e`) | 13.86:1 | Sí (>= 8.1) |
| `--color-error` (`#7f1d1d`) | `--color-canvas` / `--color-error-tint` | 10.02 / 8.84:1 | Sí (>= 8.1) |
| `--color-success` (`#0f4526`) | `--color-canvas` / `--color-success-tint` | 11.09 / 9.86:1 | Sí (>= 8.1) |
| `--color-warning` (`#5c3b00`) | `--color-canvas` / `--color-warning-tint` | 10.06 / 9.33:1 | Sí (>= 8.1) |
| `--color-on-inverse` (`#ffffff`) | `--color-inverse-bg` (`#141414`) | 18.43:1 | Sí (>= 8.1) |
| `--color-on-inverse-muted` (`#e0e0e0`) | `--color-inverse-bg` (`#141414`) | 13.94:1 | Sí (>= 8.1) |
| `--color-border-strong` (`#707070`) | `--color-canvas` (`#ffffff`) | 4.95:1 | Sí (>= 3.0) |

Reglas de color:
- Nunca comunicar estado únicamente con color; acompañar siempre con texto o ícono.
- Enlaces dentro de texto corrido usan `--color-brand` y subrayado visible.
- Sin modo oscuro en esta versión; toda la aplicación opera en `color-scheme: light`.

## 3. Tipografía: 1 familia, máximo 5 tamaños, 3 pesos

- **Familia única:** **Sofia Sans** (SIL OFL 1.1), alojada localmente en `apps/web/public/fonts/` (`SofiaSans-Latin.woff2` y `SofiaSans-LatinExt.woff2`, pesos `400..700`). Sin peticiones a CDN ni mezcla de fuentes.

### Escala cerrada de 5 tamaños y tracking calibrado para Sofia Sans

| Token | Tamaño | Interlineado | Tracking (`letter-spacing`) | Uso exclusivo |
| --- | --- | --- | --- | --- |
| `--text-sm` | `0.875rem` (14 px) | `1.4` | `0` (`--letter-spacing-body`) | Metadatos, etiquetas, badges, ayudas y pie compacto |
| `--text-base` | `1rem` (16 px) | `1.5` | `0` (`--letter-spacing-body`) | Texto base, botones, campos de formulario y enlaces |
| `--text-lg` | `1.25rem` (20 px) | `1.3` (título) / `1.5` (lead) | `-0.005em` (`--letter-spacing-subheading`) | Subtítulo del hero, títulos de tarjeta (`h3`) y subsecciones (`h4`) |
| `--text-xl` | `1.625rem` (26 px) | `1.2` | `-0.01em` (`--letter-spacing-heading`) | `h1` de páginas interiores y `h2` de sección |
| `--text-display` | `clamp(2rem, 2.2vw + 1.4rem, 2.75rem)` (32 a 44 px) | `1.12` | `-0.015em` (`--letter-spacing-display`) | `h1` principal del aterrizaje |

### Escala cerrada de 3 pesos

- `--weight-regular: 400` (cuerpo y párrafos)
- `--weight-semibold: 600` (etiquetas, controles, enlaces de acción, subtítulos enfatizados)
- `--weight-bold: 700` (encabezados `h1` a `h3` y marca)

Reglas tipográficas:
- Prohibido inventar tamaños o pesos fuera de las dos tablas anteriores.
- Sin mayúsculas forzadas con tracking amplio y sin etiquetas eyebrow/kicker sobre encabezados.
- Medida de lectura controlada (`max-width: 68ch`); cifras de sueldo, horarios y conteos con `font-variant-numeric: tabular-nums`.
- Campos editables mantienen mínimo `16 px` (`--text-base`) para evitar zoom automático en iOS.

## 4. Espacio, padding, radios y densidad

### Escala única de espacio (base 4 px, sin valores inventados)

| Token | Valor | Uso típico |
| --- | --- | --- |
| `--space-1` | `0.25rem` (4 px) | Ajustes finos, offset de subrayado |
| `--space-2` | `0.5rem` (8 px) | Separación mínima entre objetivos táctiles, gaps compactos |
| `--space-3` | `0.75rem` (12 px) | Padding vertical compacto, separación etiqueta-valor |
| `--space-4` | `1rem` (16 px) | Margen lateral móvil (`--page-gutter`), padding interno base |
| `--space-5` | `1.5rem` (24 px) | Padding de tarjetas, margen lateral en tablet, separación de bloques |
| `--space-6` | `2rem` (32 px) | Margen lateral escritorio, separación de secciones en móvil |
| `--space-7` | `3rem` (48 px) | Altura mínima táctil (`48 px`), separación de secciones en escritorio |
| `--space-8` | `4rem` (64 px) | Espaciado estructural amplio en escritorio |
| `--space-9` | `6rem` (96 px) | Reserva máxima de respiración vertical cuando el contenido lo pida |

Contenedor principal: `.page-container` centrado con `--container-max: 75rem` (`1200 px`) y tokens estructurales únicos:
- `--page-gutter`: `16 px` (`--space-4`) -> `24 px` (`--space-5`, `>= 600 px`) -> `32 px` (`--space-6`, `>= 1024 px`).
- **Iconografía cerrada (1 tamaño único):** `--size-icon-sm: 1.125rem` (`18 px`) para todos los iconos de interfaz del proyecto (controles, botones, inputs, selects, sidebar, WhatsApp, listas, estados vacíos/error y hero). Prohibido usar tamaños sueltos (`size-4`, `size-5`, `size-8`, `var(--space-4/5)`).
- `--page-top-space` (header a main): `16 px` (`--space-4`) -> `24 px` (`--space-5`, `>= 600 px`).
- `--page-bottom-space` (main a footer): `32 px` (`--space-6`) -> `48 px` (`--space-7`, `>= 840 px`).
- `--page-section-space` (entre secciones): `24 px` (`--space-5`) -> `32 px` (`--space-6`, `>= 600 px`) -> `48 px` (`--space-7`, `>= 840 px`).
- `--page-content-gap` (entre bloques internos): `16 px` (`--space-4`) -> `24 px` (`--space-5`, `>= 600 px`).
- `--card-padding` (tarjetas y avisos): `16 px` (`--space-4`) -> `24 px` (`--space-5`, `>= 600 px`).

### Radios y elevación

- `--radius-badge: 0.375rem` (6 px): badges y etiquetas compactas.
- `--radius-control: 0.5rem` (8 px): botones, inputs, selects, chips.
- `--radius-card: 0.75rem` (12 px): tarjetas, paneles y menús.
- `--radius-modal: 1rem` (16 px): diálogos y hojas modales.
- **Elevación plana:** nivel 0 sobre `--color-canvas`, nivel 1 relleno `--color-surface`, nivel 2 borde `1 px` `--color-hairline` (decorativo para agrupar tarjetas, con la jerarquía apoyada en espacio y superficie) o `--color-border-strong` (controles e inputs con contraste >= 3:1). Cero `box-shadow` decorativo.

## 5. Breakpoints mobile-first

Los estilos base cubren `320 px`. Todas las media queries usan `min-width`:

| Nombre | Media query | Comportamiento |
| --- | --- | --- |
| `base` | `320 px` | 1 columna, menú móvil etiquetado, tablas a tarjetas, cero overflow horizontal |
| `sm` | `min-width: 37.5rem` (600 px) | Cuadrículas de 2 columnas donde el contenido lo pide, `--page-gutter: 24 px` |
| `md` | `min-width: 52.5rem` (840 px) | Navegación de escritorio horizontal, layouts de 2 columnas de página, sidebar admin |
| `lg` | `min-width: 64rem` (1024 px) | Cuadrículas de 3 columnas, `--page-gutter: 32 px` |
| `xl` | `min-width: 80rem` (1280 px) | Contenedor limitado a `1200 px` |

## 6. Accesibilidad, superficies de navegador y movimiento

- `<html lang="es-MX">`, `<title>` único por ruta, enlace `Saltar al contenido`, landmarks `header`, `nav`, `main`, `footer` en páginas públicas.
- Foco visible global de `2 px` con separación de `2 px` (`--color-focus` sobre claro, `--color-focus-on-dark` sobre oscuro). En campos editables el anillo es interno para no recortar.
- `cursor: pointer` en todos los controles activos y `cursor: not-allowed` en deshabilitados, definidos en `@layer base`.
- Superficies del navegador integradas: `::selection` con `--color-brand-tint` y `--color-ink`, `caret-color: var(--color-brand)`, y barra de scroll minimalista en escritorio (`--color-border-strong` en reposo, `--color-text-muted` en hover, `--color-brand` al arrastrar, canal transparente y sin flechas).
- `prefers-reduced-motion: reduce` elimina toda transición o animación no esencial.

## 7. Arquitectura de páginas reales

- **Inicio (`/`):** encabezado público + hero orientado a acción (H1, descripción clara, CTAs a Vacantes y Transporte, panel de datos reales de planta y transporte) + vista previa de hasta 3 vacantes publicadas con estados completos + bloque desplegable de reclutamiento libre y seguro + pie de página con ubicación real y enlaces existentes.
- **Vacantes (`/vacancies`):** búsqueda, filtro por área, listado paginado de vacantes publicadas con vista de detalle y contacto directo.
- **Transporte (`/transporte`):** búsqueda por colonia/parada, filtro por turno y acordeón de rutas reales con horarios completos.
- **Empresa (`/about`):** historia, servicios, productos, calidad y ubicación real en Querétaro.
- **Contacto (`/contact`):** ficha de reclutamiento con teléfonos, WhatsApp, correo y dirección desde configuración.
- **Administración (`/auth`, `/dashboard`, `/analytics`):** acceso autenticado, CRUD de vacantes en Supabase y tablero de analítica agregada.

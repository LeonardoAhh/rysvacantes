# design.md: Sistema de diseño de ViñoPlastic

Fuente de verdad visual del sitio de reclutamiento y panel de vacantes de ViñoPlastic. Todo color, tamaño, peso, espacio y radio que use la interfaz sale exclusivamente de `packages/ui/src/styles/tokens.css`. Si un valor no existe como token, se aprueba y documenta aquí antes de usarlo.

Dial: ENERGY 1 / RHYTHM 2 / MOTION 2

## 1. Principios de diseño

1. **Claridad operativa primero.** Una persona que busca empleo desde su teléfono debe ver vacantes, sueldo, transporte y contacto en pocos segundos, sin adorno innecesario.
2. **Mobile-first real.** La interfaz se construye desde `320 px` hacia arriba; las media queries solo amplían con `min-width` cuando el contenido pide más columnas.
3. **Contraste alto garantizado.** Todo texto cumple **>= 8.1:1** contra su fondo (superando WCAG 2.2 AA). Todo borde, ícono significativo o foco cumple **>= 3:1**.
4. **Plano, sobrio y sin ruido.** Sin sombras ni degradados en la interfaz; la jerarquía se construye con superficie, borde de 1 px, espacio y escala tipográfica.
5. **Contenido real y honesto.** Vacantes, rutas, horarios, ubicación y contacto salen de Supabase o de los módulos de configuración en `apps/web/src/lib/`, nunca inventados en componentes.
6. **Sin bucles de animación.** Escala cerrada de movimiento (`--duration-instant: 80 ms`, `--duration-fast: 160 ms`, `--duration-base: 240 ms`, `--duration-layout: 280 ms`, `--duration-spring: 400 ms`, `--stagger: 50 ms`) ligada a interacción o entrada puntual, respetando siempre `prefers-reduced-motion`. Detalle en la sección 8.

## 2. Color: máximo 5 familias

La paleta activa se limita estrictamente a **5 familias de color**:

| Familia | Tokens base | Uso permitido |
| --- | --- | --- |
| **1. Neutro ("papel cálido")** | `--color-canvas` (`#f5f3ec`, marfil), `--color-card` (`#eeece3`, avena), `--color-surface` (`#e6e4d9`), `--color-ink` (`#141413`), `--color-text-muted` (`#3d3c38`), `--color-border-strong` (`#6e6c64`), `--color-hairline` (`#d9d6ca`), `--color-inverse-bg` (`#141413`), `--color-on-inverse` (`#f5f3ec`), `--color-on-inverse-muted` (`#dedcd1`) | Lienzo, tarjetas y menús, superficies de agrupación y hover, texto principal/secundario, bordes, divisores y secciones oscuras. Sin blanco ni negro puros: reducen el deslumbramiento y el halo del texto. |
| **2. Marca** | `--color-brand` (`#103672`), `--color-brand-hover` (`#0b2a5e`), `--color-brand-active` (`#081f47`), `--color-brand-tint` (`#e8eef8`), `--color-on-brand` (`#ffffff`) | Acento único: botón principal, palabra clave de marca, enlaces, estado activo y selección |
| **3. Error** | `--color-error` (`#781a1a`), `--color-error-tint` (`#fdecec`) | Errores de formulario, alertas críticas y acciones destructivas (con texto e ícono) |
| **4. Éxito** | `--color-success` (`#0f4526`), `--color-success-tint` (`#e8f5ec`) | Confirmaciones y estado publicado (con texto e ícono) |
| **5. Aviso** | `--color-warning` (`#573700`), `--color-warning-tint` (`#fff4d6`) | Advertencias y estado pausado (con texto e ícono) |

### Tabla de contraste verificada (WCAG 2.x)

| Texto / elemento | Fondo | Ratio | Cumple |
| --- | --- | --- | --- |
| `--color-ink` (`#141413`) | canvas / card / surface | 16.60 / 15.57 / 14.45:1 | Sí (>= 8.1) |
| `--color-text-muted` (`#3d3c38`) | canvas / card / surface | 9.94 / 9.33 / 8.66:1 | Sí (>= 8.1) |
| `--color-brand` (`#103672`) | canvas / card / surface | 10.55 / 9.90 / 9.18:1 | Sí (>= 8.1) |
| `--color-brand` (`#103672`) | `--color-brand-tint` (`#e8eef8`) | 10.05:1 | Sí (>= 8.1) |
| `--color-on-brand` (`#ffffff`) | `--color-brand` (`#103672`) | 11.71:1 | Sí (>= 8.1) |
| `--color-on-brand` (`#ffffff`) | `--color-brand-hover` (`#0b2a5e`) | 13.86:1 | Sí (>= 8.1) |
| `--color-error` (`#781a1a`) | canvas / card / surface / `--color-error-tint` | 9.64 / 9.05 / 8.39 / 9.37:1 | Sí (>= 8.1) |
| `--color-success` (`#0f4526`) | canvas / surface / `--color-success-tint` | 9.96 / 8.67 / 9.85:1 | Sí (>= 8.1) |
| `--color-warning` (`#573700`) | canvas / card / surface / `--color-warning-tint` | 9.69 / 9.09 / 8.44 / 9.82:1 | Sí (>= 8.1) |
| `--color-on-inverse` (`#f5f3ec`) | `--color-inverse-bg` (`#141413`) | 16.60:1 | Sí (>= 8.1) |
| `--color-on-inverse-muted` (`#dedcd1`) | `--color-inverse-bg` (`#141413`) / `--color-brand` | 13.40 / 8.51:1 | Sí (>= 8.1) |
| `--color-border-strong` (`#6e6c64`) | canvas / card / surface | 4.74 / 4.44 / 4.12:1 | Sí (>= 3.0) |

Listas: las filas de datos, documentos y citas se agrupan con líneas `--color-hairline` arriba de cada fila, no con cajas. Las tarjetas se reservan para objetos con acciones propias (vacantes).

Reglas de color:
- Nunca comunicar estado únicamente con color; acompañar siempre con texto o ícono.
- Enlaces dentro de texto corrido usan `--color-brand` y subrayado visible.
- **Modo oscuro automático:** sigue la preferencia del dispositivo (`prefers-color-scheme`), sin botón para cambiar de tema. Solo cambian los tokens de color, en el bloque oscuro de `tokens.css`; tipografía, espacio, radios y elevación son los mismos. El pase de entrevista se dibuja siempre con la paleta clara (`[data-theme="light"]`) porque es un documento para mostrar en caseta.

| Rol | Claro | Oscuro | Peor contraste en oscuro |
| --- | --- | --- | --- |
| Lienzo / tarjeta / superficie | `#f5f3ec` / `#eeece3` / `#e6e4d9` | `#141413` / `#1e1e1c` / `#282826` | — |
| Texto principal | `#141413` | `#ece9df` | 12.16:1 (superficie) |
| Texto secundario | `#3d3c38` | `#cbc8bc` | 8.56:1 (tinte de marca) |
| Marca (enlaces, botón principal) | `#103672` | `#a9c4f5` | 8.13:1 (tinte de marca) |
| Texto sobre marca | `#ffffff` | `#0b1f45` | 9.18:1 |
| Error / éxito / aviso | `#781a1a` / `#0f4526` / `#573700` | `#f4b4b0` / `#9fd9b3` / `#ecca7f` | 8.20:1 |
| Borde de campos | `#6e6c64` | `#8e8c84` | 4.26:1 (>= 3:1) |
| Línea fina | `#d9d6ca` | `#3d3d3a` | decorativa |
| Nivel 3 | banda tinta `#141413` | banda marfil `#ece9df` | 15.18:1 |

En oscuro la tinta y el marfil se intercambian, así que el nivel 3 (WhatsApp) pasa a ser una banda marfil. La barra del navegador usa `theme-color` por esquema: `#f5f3ec` en claro y `#141413` en oscuro.

## 3. Tipografía: 1 familia, máximo 5 tamaños, 3 pesos

- **Familia única:** **Sofia Sans** (SIL OFL 1.1), alojada localmente en `apps/web/public/fonts/` (`SofiaSans-Latin.woff2` y `SofiaSans-LatinExt.woff2`, pesos `400..700`). Sin peticiones a CDN ni mezcla de fuentes.

### Escala cerrada de 5 tamaños y tracking calibrado para Sofia Sans

| Token | Tamaño | Interlineado | Tracking (`letter-spacing`) | Uso exclusivo |
| --- | --- | --- | --- | --- |
| `--text-sm` | `0.8125rem` (13 px) | `1.4` | `0` (`--letter-spacing-body`) | Metadatos, etiquetas, badges, ayudas y pie compacto |
| `--text-base` | `0.9375rem` (15 px) | `1.5` | `0` (`--letter-spacing-body`) | Texto base, botones, enlaces y cuerpo de tarjetas |
| `--text-lg` | `1.125rem` (18 px) | `1.3` (título) / `1.5` (lead) | `-0.005em` (`--letter-spacing-subheading`) | Títulos de tarjeta (`h3`), títulos de modal y subsecciones (`h4`) |
| `--text-xl` | `1.375rem` (22 px) | `1.2` | `-0.01em` (`--letter-spacing-heading`) | `h1` de páginas interiores y `h2` de sección |
| `--text-display` | `clamp(1.75rem, 1.8vw + 1.25rem, 2.25rem)` (28 a 36 px) | `1.12` | `-0.015em` (`--letter-spacing-display`) | `h1` principal del aterrizaje |

### Escala cerrada de 3 pesos

- `--weight-regular: 400` (cuerpo y párrafos)
- `--weight-semibold: 600` (etiquetas, controles, enlaces de acción, subtítulos enfatizados)
- `--weight-bold: 700` (encabezados `h1` a `h3` y marca)

Reglas tipográficas:
- Prohibido inventar tamaños o pesos fuera de las dos tablas anteriores.
- Sin mayúsculas forzadas con tracking amplio y sin etiquetas eyebrow/kicker sobre encabezados.
- Medida de lectura controlada (`max-width: 68ch`); cifras de sueldo, horarios y conteos con `font-variant-numeric: tabular-nums`.
- Campos editables mantienen mínimo `16 px` (`1rem`) en dispositivos táctiles para evitar zoom automático en iOS.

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
- `--page-bottom-space` (main a footer): `24 px` (`--space-5`) -> `32 px` (`--space-6`, `>= 600 px`).
- `--page-section-space` (entre secciones): `24 px` (`--space-5`) -> `32 px` (`--space-6`, `>= 600 px`).
- `--page-content-gap` (entre bloques internos): `16 px` (`--space-4`) -> `24 px` (`--space-5`, `>= 600 px`).
- `--card-padding` (tarjetas y avisos): `16 px` (`--space-4`) -> `24 px` (`--space-5`, `>= 600 px`).

Medidas compartidas añadidas para no escribir valores sueltos: `--container-panel` (18rem: cajón móvil, popovers, columna lateral de rutas y alto máximo de listas), `--chart-height` (15rem) y `--chart-height-lg` (21rem) para la gráfica, y `--opacity-busy` (0.55) para el contenido que se recarga.

### Radios y elevación

Escala de radios por rol (Tailwind `rounded-xs` a `rounded-xl` apunta a estos tokens):

| Escala | Token | Valor | Uso |
| --- | --- | --- | --- |
| xs | `--radius-badge`, `--radius-media` | 4 px | Badges, etiquetas, chips de código, imágenes y mapas |
| sm | `--radius-field` | 8 px | Inputs, selects, textareas, pestañas, chips de opción, navegación, opciones de menú y botones de ícono |
| md | `--radius-control` | 10 px | Botones con texto |
| lg | `--radius-card` | 12 px | Tarjetas, avisos, menús y popovers |
| xl | `--radius-modal` | 16 px | Diálogos y hojas |
| full | `--radius-pill` | 9999 px | Asa de la hoja y barra de scroll |

Ninguna imagen pasa de xs ni ninguna tarjeta de lg.

Elevación por tono, nunca por sombra (tokens `--elevation-*`):

| Nivel | Tratamiento | Clase | Uso |
| --- | --- | --- | --- |
| 0 | Plano sobre el lienzo marfil | ninguna | Textos, listas con líneas y cuadrículas |
| 1 | Relleno avena, sin línea (borde transparente para el hover) | `.surface-card` | Tarjetas de vacante, rutas, hero, documentos |
| 2 | Tono `--color-surface` con línea fina | `.surface-panel`, botón `outline` | Avisos agrupados, botones secundarios, chips |
| 3 | Banda tinta (`--elevation-3-hover` `#30302e` en hover) | `.surface-inverse` | Botones de WhatsApp y secciones oscuras puntuales |

El pie de página es nivel 0: una sola línea con `©` y el enlace al aviso de privacidad. No repite navegación, dirección ni contacto, que ya viven en el header, la barra inferior, Empresa y Contacto.

Los campos editables (inputs, selects, casillas) conservan el borde `--color-border-strong` (>= 3:1) para que su límite se distinga. Los botones secundarios usan el nivel 2: los identifica su texto (14.5:1), no el borde. Los menús flotantes conservan el borde fuerte para separarse del contenido que cubren.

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
- Superficies del navegador integradas: `::selection` con `--color-brand-tint` y `--color-ink`, `caret-color: var(--color-brand)`, y barra de scroll minimalista en escritorio: píldora de 4 px en un carril de 12 px que crece a 8 px bajo el puntero (`--color-border-strong` en reposo, `--color-text-muted` en hover, `--color-ink` al arrastrar), canal transparente y sin flechas.
- `prefers-reduced-motion: reduce` elimina toda transición o animación no esencial.

## 7. Arquitectura de páginas reales

- **Inicio (`/`):** encabezado público + hero orientado a acción (H1, descripción clara, CTAs a Vacantes y Transporte, panel de datos reales de planta y transporte) + vista previa de hasta 3 vacantes publicadas con estados completos + bloque desplegable de reclutamiento libre y seguro + pie de página mínimo (aviso de privacidad).
- **Vacantes (`/vacancies`):** búsqueda, filtro por área, listado paginado de vacantes publicadas con vista de detalle y contacto directo.
- **Transporte (`/transporte`):** búsqueda por colonia/parada, filtro por turno y acordeón de rutas reales con horarios completos.
- **Empresa (`/about`):** historia, servicios, productos, calidad y ubicación real en Querétaro.
- **Contacto (`/contact`):** ficha de reclutamiento con teléfonos, WhatsApp, correo y dirección desde configuración.
- **Administración (`/auth`, `/dashboard`, `/analytics`):** acceso autenticado, CRUD de vacantes en Supabase y tablero de analítica agregada.

## 8. Movimiento (`packages/ui/src/styles/motion.css`)

Mismo lenguaje que el workspace de Reclutamiento ("Planta": el material sale de la boquilla). Cada animación ocurre una vez, al entrar o por una acción, y `prefers-reduced-motion` las apaga todas.

- **Entrada de página:** solo `main` se desliza 12 px desde la izquierda y aparece (`--duration-layout`); header y barra inferior no se mueven. Atrás y adelante: solo fundido.
- **Extrusión de tarjetas:** cada `.surface-card` se descubre de izquierda a derecha con `clip-path`, sin mover el layout, en cascada de `--stagger` por `--card-order` hasta la quinta.
- **Hoja inferior:** sube desde fuera de pantalla con `--easing-spring` en `--duration-spring` y baja rápido (`--duration-fast`); una sombra sólida del color de la hoja cubre el rebote.
- **Menús, selects y popovers:** salen del lado de su disparador (4 px) con escala 0.98; diálogos suben 8 px con escala 0.98.
- **Pista de scroll (`.scroll-hint`):** un desvanecido de 12 px al pie de un área con scroll interno avisa que hay más y se quita al llegar al final. Si el área no hace scroll, no hay máscara.
- **Microinteracciones:** la palomita de la casilla y la confirmación se trazan de izquierda a derecha; los errores de campo aparecen subiendo 4 px; los estados de error entran subiendo 8 px.
- **Skeletons:** cada skeleton usa las mismas clases de layout que el contenido que reemplaza y barras `skeleton-line` (alto de 1 em y márgenes hasta completar `1lh`), con `skeleton-text-sm/base/lg/xl`, `skeleton-badge` y `skeleton-control` cuando el tipo no se hereda. Así nada se mueve al llegar los datos. Los placeholders no se animan solos (ni extrusión ni fundido propio): el cambio a contenido es un fundido cruzado y solo el contenido nuevo entra animado.

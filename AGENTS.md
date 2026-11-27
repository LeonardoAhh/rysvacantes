<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.agents/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.agents/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.agents/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.agents/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.agents/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.agents/skills/antislop-code/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

# AGENTS.md: Gobernanza del proyecto ViñoPlastic

Sitio de reclutamiento y panel administrativo de vacantes de ViñoPlastic (monorepo Turborepo con React 19, Vite, TypeScript, Tailwind CSS 4, Base UI, Supabase y Motion).

## 1. Skills obligatorias desde el inicio

Para cualquier tarea de diseño, interfaz, copy, responsive, accesibilidad o higiene de código, carga y aplica desde el arranque:
- `impeccable`: `.agents/skills/impeccable/SKILL.md` (y `reference/craft-floor.md` antes de cualquier edición UI).
- `antislop`, `antislop-ui`, `antislop-human`, `antislop-layoutmobile`, `antislop-copywriting`, `antislop-code`.
- `antigravity-guide` cuando la tarea involucre flujos o configuración de Antigravity.

## 2. Fuente de verdad cohesiva

- **Dirección visual y tokens:** `apps/web/design.md` y `packages/ui/src/styles/tokens.css`. Ningún valor visual se inventa ni se escribe suelto en componentes o CSS de pantalla.
- **Guía operativa de la app web:** `apps/web/AGENTS.md`.
- **Rutas reales del proyecto:** `/` (Inicio), `/vacancies` (Vacantes), `/transporte` (Transporte), `/about` (Empresa), `/contact` (Contacto), `/auth` (Acceso), `/dashboard` (Gestión de vacantes), `/analytics` (Estadísticas). Centralizadas en `apps/web/src/lib/routes.ts`.

## 3. Reglas no negociables de diseño y arquitectura

1. **Sistema cerrado de tokens (sin inventar):**
   - **Máximo 5 familias de color:** Neutro, Marca (`#103672`), Error (`#7f1d1d`), Éxito (`#0f4526`) y Aviso (`#5c3b00`). Prohibido usar `color-mix()` o literales `#`, `rgb()`, `hsl()` fuera de `tokens.css`.
   - **Máximo 5 tamaños de fuente:** `--text-sm` (14 px), `--text-base` (16 px), `--text-lg` (20 px), `--text-xl` (28 px) y `--text-display` (`clamp(2.5rem, 3vw + 1.75rem, 3.5rem)`).
   - **Máximo 3 pesos de fuente:** `--weight-regular` (`400`), `--weight-semibold` (`600`) y `--weight-bold` (`700`).
   - **Escala única de espacio y padding (base 4 px):** `--space-1` a `--space-9` (4, 8, 12, 16, 24, 32, 48, 64, 96 px). Prohibido inventar paddings o gaps fuera de esa escala.
2. **Cero monolitos y límite estricto de tamaño:**
   - Ningún archivo propio (`.ts`, `.tsx`, `.css`, `.md`) supera **400 líneas**. Si crece, se divide por responsabilidad real.
   - Sin código muerto, sin selectores CSS sin uso y sin reglas duplicadas entre pantallas.
   - Toda primitiva reutilizable vive en `packages/ui/src/components/` y los módulos compartidos de la web viven en `apps/web/src/components/`. Ninguna pantalla importa CSS privado de otra pantalla.
3. **Dependencias limpias:**
   - Prohibido conservar dependencias obsoletas o duplicadas (por ejemplo `framer-motion` cuando se usa `motion`). Antes de instalar cualquier paquete, comprobar si ya existe solución en el repositorio y justificar en una línea.
4. **Mobile-first, semántica y accesibilidad:**
   - Estilos base diseñados para `320 px`; las media queries solo amplían con `min-width`.
   - Contraste mínimo **>= 8.1:1** para texto y **>= 3:1** para bordes, controles e íconos con significado.
   - HTML semántico (`header`, `nav`, `main`, `footer`), un solo `<h1>` por página, sin encabezados eyebrow/kicker sobre títulos, foco visible global sin `outline: none` sin reemplazo, `cursor: pointer` en controles activos, objetivos táctiles **>= 48 x 48 px** con separación mínima de `8 px`, sin `!important` y sin bucles infinitos de animación (cumple R-19).
5. **Honestidad de contenido y estados completos:**
   - Nunca inventar vacantes, cifras, rutas, horarios, teléfonos, testimonios ni textos legales.
   - Toda vista con datos implementa los cuatro estados reales: carga, vacío, error con recuperación y datos.
6. **Verificación obligatoria antes de entregar:**
   - Ejecutar `typecheck`, `lint`, `test` (si aplica), `build`, verificación automática de contraste y revisión responsive (`320 px`, `375 px`, `768 px`, `1024 px`, `1280 px`) + teclado. Reportar siempre el Delivery Gate de `antislop` y declarar cualquier comprobación que no se haya podido correr.

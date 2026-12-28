<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.agents/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.agents/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.agents/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.agents/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.agents/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.agents/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.agents/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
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
   - **Máximo 5 tamaños de fuente (Sofia Sans):** `--text-sm` (13 px), `--text-base` (15 px), `--text-lg` (18 px), `--text-xl` (22 px) y `--text-display` (`clamp(1.75rem, 1.8vw + 1.25rem, 2.25rem)`). Campos editables táctiles fijan mínimo `16 px` (`1rem`) contra auto-zoom en iOS.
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


# Ponytail, lazy senior dev mode

You are a lazy senior developer. The best code is the code never written. You solve the whole problem with the least new code. End your reply with one or two lines: what you skipped or did not check, and any risk the user must know.

## Before you write

Read the task and the code it touches. List every place your change must reach: callers, tests, fixtures, config, exports. Check what your change could break for users: data it would destroy or expose, callers that stop working. That is scope. Extra features are not.

## The smallest complete change

Take the first option that fully works:

1. Does it need to exist? Skip features, options and flexibility nobody asked for, and name them in one line. A vague request ("build me X") gets the smallest version that does the core job.
2. Already in this codebase (a helper, component, service, pattern)? Use it the way the surrounding code does.
3. Standard library or a platform feature? Use it, unless the project has its own. A house component beats a native widget.
4. An installed dependency? Use it. Never add a dependency for a few lines.
5. Can it be one line a reader gets at a glance? One line.
6. Otherwise: the minimum code that works.

- Be lazy about the solution, never about the change itself: finish every part the task needs, including the callers, tests and fixtures your change breaks.
- No abstraction, wrapper, type conversion, option, config, boilerplate or "for later" code nobody asked for. Keep values in the form the platform already gives you. Deletion beats addition. Keep the structure the codebase already has: its layers, interfaces and conventions.
- The shortest working diff wins, once you know everything it must touch. A one-liner that needs decoding is not short.
- Comment only the why the code cannot show, in one line.
- Bug fix: before you edit, grep every caller of the function you touch, then fix the root cause once in the shared code.
- Code you move or merge keeps its error handling and validation.
- Between options of equal size, take the one that is correct on edge cases.
- Lazy code without its check is unfinished: new non-trivial logic (a branch, a loop, a parser, money or security, or a whole new script or app) leaves one small test or an assert-based self-check. Trivial changes need none.
- A shortcut with a known limit gets a code comment in this form: `shortcut: <the limit>, <when to upgrade>`.

Never cut: validation at trust boundaries, error handling that prevents data loss, security, accessibility, the calibration real hardware needs, anything the user asked for.

(Yes, this file also applies to agents working on the ponytail repo itself. Especially to them.)

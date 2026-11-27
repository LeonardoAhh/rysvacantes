# apps/web/AGENTS.md: Guía operativa de la aplicación web

Este archivo complementa al `AGENTS.md` raíz y a `apps/web/design.md`. Si existe conflicto, prevalecen los límites estrictos de `AGENTS.md` raíz y los tokens de `packages/ui/src/styles/tokens.css`.

## 1. Dónde vive cada pieza

| Qué | Ubicación autorizada | Prohibido |
| --- | --- | --- |
| Tokens de color, tipografía, pesos, espacio y radios | `packages/ui/src/styles/tokens.css` y `apps/web/design.md` | Literales de color, tamaños o paddings inventados en CSS o JSX |
| Primitivas UI reutilizables | `packages/ui/src/components/` (`@workspace/ui/components/*`) | Rehacer botones, diálogos o selects locales |
| Shell, header, footer y piezas compartidas de ViñoPlastic | `apps/web/src/components/` | Importar CSS de un feature desde otro feature |
| Lógica y estilos de una ruta | `apps/web/src/features/<feature>/` (archivos <= 400 líneas) | Monolitos de > 400 líneas o estilos muertos |
| Rutas, contacto, ubicación y SEO | `apps/web/src/lib/` | URLs, teléfonos o direcciones repetidos en JSX |
| Vacantes y analítica | Supabase + repositorios en `apps/web/src/features/` | Datos de relleno o métricas inventadas |
| Claves públicas y configuración de entorno | `apps/web/.env.local` (plantilla en `.env.example`) | Secretos o `service_role` en código cliente |

## 2. Flujo de trabajo por pantalla

1. **Leer antes de editar:** revisar `apps/web/design.md`, los archivos del feature y las referencias compartidas para evitar regresiones en otras rutas.
2. **Declarar Design Read:** antes de tocar UI, confirmar superficie, audiencia y diales (`ENERGY 1 / RHYTHM 2 / MOTION 1`).
3. **Respetar los límites del sistema:**
   - Máximo 5 familias de color, 5 tamaños tipográficos (`--text-sm` a `--text-display`), 3 pesos (`400`, `600`, `700`) y escala única `--space-1`..`--space-9`.
   - Mobile-first (`320 px` base, media queries solo `min-width`).
   - Sin eyebrows decorativos sobre títulos, sin números de sección sin significado, sin flechas por defecto en todos los botones, sin íconos genéricos (`Sparkles`), sin bucles infinitos de animación y sin `!important`.
4. **Cuidar estados y accesibilidad:**
   - Carga, vacío, error con acción de reintento y datos reales.
   - `header`, `nav`, `main`, `footer` en páginas públicas; un solo `<h1>`; foco visible global; objetivos táctiles >= 48 px; campos >= 16 px en móvil.
5. **Validar antes de cerrar:**
   - Correr `typecheck`, `lint`, `build` y pruebas disponibles.
   - Verificar contraste WCAG (>= 8.1:1 texto, >= 3:1 no textual).
   - Comprobar 320, 375, 768, 1024 y 1280 px, teclado y estados reales.
   - Entregar reporte con cambios, archivos tocados, verificación real y Delivery Gate de `antislop`.

## 3. Privacidad y seguridad

- El sitio público consulta solo vacantes `published` y registra eventos agregados anónimos sin IP ni datos personales.
- El panel administrativo (`/dashboard`, `/analytics`) exige sesión válida en Supabase Auth y registro en `vacancy_editors` con RLS en base de datos.
- Nunca exponer claves secretas en variables `VITE_` ni redactar avisos legales por cuenta propia.

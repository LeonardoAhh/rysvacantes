import type { IncomingMessage, ServerResponse } from "node:http"
import {
  getDiscoveryContact,
  listOpenVacancies,
  renderLlmsText,
  renderSitemap,
  type DiscoveryVacancy,
} from "../server/discovery.ts"

// Serves /sitemap.xml and /llms.txt (see vercel.json rewrites) with the vacancies open today.
export default async function handler(
  request: IncomingMessage,
  response: ServerResponse
) {
  const file = new URL(request.url ?? "/", "http://localhost").searchParams.get(
    "file"
  )
  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseKey =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    process.env.VITE_SUPABASE_ANON_KEY
  let vacancies: DiscoveryVacancy[] = []
  try {
    vacancies = await listOpenVacancies(supabaseUrl, supabaseKey)
  } catch (error) {
    // The static pages are still worth serving when the database is unreachable.
    console.error("Discovery vacancies unavailable", error)
  }
  response.setHeader(
    "Cache-Control",
    "public, max-age=0, s-maxage=900, stale-while-revalidate=3600"
  )
  response.setHeader("X-Content-Type-Options", "nosniff")
  if (file === "llms") {
    const contact = await getDiscoveryContact(supabaseUrl, supabaseKey).catch(
      () => undefined
    )
    response.setHeader("Content-Type", "text/plain; charset=utf-8")
    response.setHeader("X-Robots-Tag", "noindex")
    response.end(renderLlmsText(vacancies, contact))
  } else {
    response.setHeader("Content-Type", "application/xml; charset=utf-8")
    response.end(renderSitemap(vacancies))
  }
}

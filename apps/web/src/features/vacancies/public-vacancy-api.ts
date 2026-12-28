import { getBusinessDate } from "@/lib/business-date"
import {
  fromVacancyRow,
  vacancyColumns,
  type SearchPublicVacancyRow,
  type VacancyRow,
} from "./vacancy-row-mapper"
import type { Vacancy } from "./vacancy-types"

export const publicVacancyPageSize = 12
export const vacancySearchMaxLength = 80

const publicLoadErrorMessage =
  "No pudimos cargar las vacantes en este momento. Intenta de nuevo."

let publicAreasCache: Promise<string[]> | null = null

export function getSupabaseRestConfig() {
  const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    import.meta.env.VITE_SUPABASE_ANON_KEY
  )?.trim()

  if (!rawUrl || !key) throw new Error(publicLoadErrorMessage)

  let origin: string
  try {
    const parsed = new URL(rawUrl)
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error(publicLoadErrorMessage)
    }
    origin = parsed.origin + parsed.pathname.replace(/\/+$/, "")
  } catch {
    throw new Error(publicLoadErrorMessage)
  }

  return { origin, key }
}

export function baseHeaders(key: string, extra?: Record<string, string>) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    ...extra,
  }
}

function parseContentRangeTotal(header: string | null, fallbackCount: number) {
  if (!header) return fallbackCount
  const match = /\/(\d+)$/.exec(header)
  if (!match) return fallbackCount
  const parsed = Number.parseInt(match[1] ?? "", 10)
  return Number.isFinite(parsed) ? parsed : fallbackCount
}

function sanitizeSearch(value: string) {
  return value
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, vacancySearchMaxLength)
}

export type PublicVacancyListOptions = {
  page: number
  search?: string
  area?: string
  signal?: AbortSignal
  pageSize?: number
}

export async function listPublicVacancies({
  page,
  search,
  area,
  signal,
  pageSize = publicVacancyPageSize,
}: PublicVacancyListOptions): Promise<{ vacancies: Vacancy[]; total: number }> {
  const { origin, key } = getSupabaseRestConfig()
  const limit = Math.max(1, Math.min(publicVacancyPageSize, pageSize))
  const start = Math.max(0, page) * limit
  const safeSearch = sanitizeSearch(search ?? "")
  const activeArea = area && area !== "all" ? area : null

  if (safeSearch) {
    const rpcResponse = await fetch(
      `${origin}/rest/v1/rpc/search_public_vacancies`,
      {
        method: "POST",
        headers: baseHeaders(key, { "Content-Type": "application/json" }),
        body: JSON.stringify({
          search_query: safeSearch,
          area_filter: activeArea,
          page_offset: start,
          page_limit: limit,
        }),
        signal,
      }
    )

    if (rpcResponse.ok) {
      const rows = (await rpcResponse.json()) as SearchPublicVacancyRow[]
      return {
        vacancies: rows.map(fromVacancyRow),
        total: rows[0] ? Number(rows[0].total_count) : 0,
      }
    }

    // shortcut: falls back to ilike until 20261214000000_vacancy_unaccent_search.sql is applied, remove fallback once deployed.
    if (rpcResponse.status !== 404) {
      throw new Error(publicLoadErrorMessage)
    }
  }

  const params = new URLSearchParams()
  params.set("select", vacancyColumns)
  params.set("status", "eq.published")
  params.set("deleted_at", "is.null")
  params.set("deadline", `gte.${getBusinessDate()}`)
  params.append("order", "created_at.desc,id.desc")
  if (activeArea) params.set("area", `eq.${activeArea}`)
  if (safeSearch) {
    const pattern = `%${safeSearch}%`
    params.set(
      "or",
      `(${["title", "shift", "area", "location", "description"]
        .map((field) => `${field}.ilike.${pattern}`)
        .join(",")})`
    )
  }

  const response = await fetch(`${origin}/rest/v1/vacancies?${params}`, {
    method: "GET",
    headers: baseHeaders(key, {
      Prefer: "count=exact",
      "Range-Unit": "items",
      Range: `${start}-${start + limit - 1}`,
    }),
    signal,
  })

  if (!response.ok && response.status !== 416) {
    throw new Error(publicLoadErrorMessage)
  }

  if (response.status === 416) {
    return {
      vacancies: [],
      total: parseContentRangeTotal(response.headers.get("content-range"), 0),
    }
  }

  const rows = (await response.json()) as VacancyRow[]
  return {
    vacancies: rows.map(fromVacancyRow),
    total: parseContentRangeTotal(
      response.headers.get("content-range"),
      rows.length
    ),
  }
}

export async function getPublicVacancyById(
  id: string,
  signal?: AbortSignal
): Promise<Vacancy | null> {
  const safeId = id.trim()
  if (!safeId) return null

  const { origin, key } = getSupabaseRestConfig()
  const params = new URLSearchParams()
  params.set("select", vacancyColumns)
  params.set("id", `eq.${safeId}`)
  params.set("status", "eq.published")
  params.set("deleted_at", "is.null")
  params.set("deadline", `gte.${getBusinessDate()}`)
  params.set("limit", "1")

  const response = await fetch(`${origin}/rest/v1/vacancies?${params}`, {
    method: "GET",
    headers: baseHeaders(key),
    signal,
  })

  if (!response.ok) throw new Error(publicLoadErrorMessage)
  const rows = (await response.json()) as VacancyRow[]
  return rows[0] ? fromVacancyRow(rows[0]) : null
}

export async function listPublicAreas(): Promise<string[]> {
  let request = publicAreasCache

  if (!request) {
    request = (async () => {
      const { origin, key } = getSupabaseRestConfig()
      const response = await fetch(
        `${origin}/rest/v1/rpc/public_vacancy_areas`,
        {
          method: "POST",
          headers: baseHeaders(key, { "Content-Type": "application/json" }),
          body: "{}",
        }
      )
      if (!response.ok) throw new Error(publicLoadErrorMessage)
      const rows = (await response.json()) as { area: string }[]
      return rows.map((row) => row.area)
    })().catch((error: unknown) => {
      if (publicAreasCache === request) publicAreasCache = null
      throw error
    })
    publicAreasCache = request
  }

  return request
}

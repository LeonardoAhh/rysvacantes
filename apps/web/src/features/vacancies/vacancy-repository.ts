import { supabase } from "@/lib/supabase"
import { getBusinessDate } from "@/lib/business-date"
import { VacancyConflictError } from "./vacancy-conflict"
import { splitVacancyShiftFromTitle } from "./vacancy-shift"
import {
  fromVacancyRow,
  toVacancyRow,
  vacancyColumns,
  type SearchPublicVacancyRow,
  type VacancyRow,
} from "./vacancy-row-mapper"
import {
  getCachedPublicVacancies,
  invalidatePublicVacancyCache,
  publicCacheTtlMs,
  setCachedPublicVacancies,
} from "./vacancy-cache"
import {
  hasCompleteVacancyDetails,
  type Vacancy,
  type VacancyFormValues,
  type VacancyStatus,
} from "./vacancy-types"

export {
  getCachedPublicVacancies,
  invalidatePublicVacancyCache,
  publicCacheTtlMs,
  setCachedPublicVacancies,
}

export const vacancyPageSize = 12
export const vacancySearchMaxLength = 80
const publicLoadErrorMessage =
  "No pudimos cargar las vacantes en este momento. Intenta de nuevo."

let publicAreasCache: Promise<string[]> | null = null

type ListOptions = {
  scope: "public" | "editor"
  page: number
  search?: string
  area?: string
  status?: VacancyStatus
  archived?: boolean
  signal?: AbortSignal
  pageSize?: number
}

function client(scope: "public" | "editor" = "editor") {
  if (!supabase) {
    throw new Error(
      scope === "public"
        ? publicLoadErrorMessage
        : "La conexión con vacantes no está configurada."
    )
  }
  return supabase
}

function dataError(
  code: string | undefined,
  action: string,
  scope: "public" | "editor" = "editor"
) {
  if (scope === "public") return new Error(publicLoadErrorMessage)
  if (code === "40001" || code === "PGRST116") return new VacancyConflictError()
  if (code === "23514")
    return new Error(
      "Revisa el turno, el sueldo bruto y su período. La base de datos rechazó un valor inválido."
    )
  if (
    code === "PGRST205" ||
    code === "PGRST204" ||
    code === "42P01" ||
    code === "42703"
  ) {
    return new Error("La base de vacantes necesita las migraciones pendientes.")
  }
  if (code === "42501") {
    return new Error("Tu cuenta no tiene permiso para gestionar vacantes.")
  }
  return new Error(`No se pudieron ${action} las vacantes. Inténtalo de nuevo.`)
}

function sanitizeSearch(value: string) {
  return value
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, vacancySearchMaxLength)
}

export async function listVacancies({
  scope,
  page,
  search,
  area,
  status,
  archived = false,
  signal,
  pageSize = vacancyPageSize,
}: ListOptions) {
  const limit = Math.max(1, Math.min(vacancyPageSize, pageSize))
  const start = Math.max(0, page) * limit
  const safeSearch = sanitizeSearch(search ?? "")
  const activeArea = area && area !== "all" ? area : null

  if (scope === "public" && safeSearch) {
    const rpcQuery = client("public").rpc("search_public_vacancies", {
      search_query: safeSearch,
      area_filter: activeArea,
      page_offset: start,
      page_limit: limit,
    })
    const { data, error } = await (signal
      ? rpcQuery.abortSignal(signal)
      : rpcQuery)
    if (!error) {
      const rows = (data ?? []) as SearchPublicVacancyRow[]
      return {
        vacancies: rows.map(fromVacancyRow),
        total: rows[0] ? Number(rows[0].total_count) : 0,
      }
    }
    // shortcut: falls back to ilike until 20261214000000_vacancy_unaccent_search.sql is applied, remove fallback once deployed.
    if (error.code !== "PGRST202" && error.code !== "42883") {
      throw dataError(error.code, "consultar", "public")
    }
  }

  let query = client(scope)
    .from("vacancies")
    .select(vacancyColumns, { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + limit - 1)

  if (scope === "public")
    query = query
      .eq("status", "published")
      .is("deleted_at", null)
      .gte("deadline", getBusinessDate())
  else
    query = archived
      ? query.not("deleted_at", "is", null)
      : query.is("deleted_at", null)
  if (status) query = query.eq("status", status)
  if (activeArea) query = query.eq("area", activeArea)

  if (safeSearch) {
    const pattern = `%${safeSearch}%`
    query = query.or(
      ["title", "shift", "area", "location", "description"]
        .map((field) => `${field}.ilike.${pattern}`)
        .join(",")
    )
  }

  const { data, count, error } = await (signal
    ? query.abortSignal(signal)
    : query)
  if (error) throw dataError(error.code, "consultar", scope)
  return {
    vacancies: ((data ?? []) as VacancyRow[]).map(fromVacancyRow),
    total: count ?? 0,
  }
}

export async function getPublicVacancyById(id: string, signal?: AbortSignal) {
  const safeId = id.trim()
  if (!safeId) return null

  let query = client("public")
    .from("vacancies")
    .select(vacancyColumns)
    .eq("id", safeId)
    .eq("status", "published")
    .is("deleted_at", null)
    .gte("deadline", getBusinessDate())

  if (signal) query = query.abortSignal(signal)
  const { data, error } = await query.maybeSingle()
  if (error) throw dataError(error.code, "consultar", "public")
  return data ? fromVacancyRow(data as VacancyRow) : null
}

export async function listPublicAreas() {
  let request = publicAreasCache

  if (!request) {
    request = Promise.resolve(
      client("public")
        .rpc("public_vacancy_areas")
        .then(({ data, error }) => {
          if (error) throw dataError(error.code, "consultar", "public")
          return ((data ?? []) as { area: string }[]).map((row) => row.area)
        })
    ).catch((error: unknown) => {
      if (publicAreasCache === request) publicAreasCache = null
      throw error
    })
    publicAreasCache = request
  }

  return request
}

function invalidatePublicAreas() {
  publicAreasCache = null
  invalidatePublicVacancyCache()
}

export async function isVacancyEditor() {
  const { data, error } = await client().rpc("is_vacancy_editor")
  if (error) throw dataError(error.code, "verificar")
  return data === true
}

export async function createVacancy(
  values: VacancyFormValues,
  requestId: string = crypto.randomUUID()
) {
  const { data, error } = await client()
    .from("vacancies")
    .insert({ id: requestId, ...toVacancyRow(values) })
    .select(vacancyColumns)
    .single()
  if (error?.code === "23505") {
    const previous = await client()
      .from("vacancies")
      .select(vacancyColumns)
      .eq("id", requestId)
      .single()
    if (previous.error || !previous.data)
      throw dataError(previous.error?.code, "crear")
    const saved = previous.data as VacancyRow
    if (
      Object.entries(toVacancyRow(values)).some(
        ([key, value]) => saved[key as keyof VacancyRow] !== value
      )
    ) {
      throw new Error(
        "La vacante ya se guardó en un intento anterior con otros datos. Cierra el formulario y revisa la vacante en Gestión antes de editarla."
      )
    }
    invalidatePublicAreas()
    return fromVacancyRow(saved)
  }
  if (error || !data) throw dataError(error?.code, "crear")
  invalidatePublicAreas()
  return fromVacancyRow(data as VacancyRow)
}

export async function updateVacancy(
  id: string,
  version: number,
  values: VacancyFormValues
) {
  const { data, error } = await client()
    .from("vacancies")
    .update({ ...toVacancyRow(values), version: version + 1 })
    .eq("id", id)
    .eq("version", version)
    .is("deleted_at", null)
    .select(vacancyColumns)
    .single()
  if (error || !data) throw dataError(error?.code, "actualizar")
  invalidatePublicAreas()
  return fromVacancyRow(data as VacancyRow)
}

export async function setVacancyArchived(
  id: string,
  version: number,
  archived: boolean
) {
  const { data, error } = await client()
    .from("vacancies")
    .update({
      deleted_at: archived ? new Date().toISOString() : null,
      version: version + 1,
    })
    .eq("id", id)
    .eq("version", version)
    .select("id")
    .single()
  if (error || !data)
    throw dataError(error?.code, archived ? "archivar" : "restaurar")
  invalidatePublicAreas()
}

export async function importLegacyVacancies(vacancies: readonly Vacancy[]) {
  const rows = vacancies.map((vacancy) => ({
    id: vacancy.id,
    ...toVacancyRow({
      ...vacancy,
      ...splitVacancyShiftFromTitle(vacancy.title, vacancy.shift),
      status:
        vacancy.status === "published" &&
        (!hasCompleteVacancyDetails(vacancy) ||
          !vacancy.shift.trim() ||
          !vacancy.salaryPeriod ||
          !/^\$[^$]*\d[^$]*$/.test(vacancy.salary))
          ? "draft"
          : vacancy.status,
    }),
  }))

  for (let start = 0; start < rows.length; start += 20) {
    const { error } = await client()
      .from("vacancies")
      .upsert(rows.slice(start, start + 20), {
        onConflict: "id",
        ignoreDuplicates: true,
      })
    if (error) throw dataError(error.code, "importar")
  }
  invalidatePublicAreas()
}

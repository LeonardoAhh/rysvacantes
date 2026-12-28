import { useSyncExternalStore } from "react"
import { supabase } from "@/lib/supabase"
import {
  parseSiteSetting,
  siteSettingKeys,
  type SiteSettingKey,
  type SiteSettings,
} from "./site-settings-types"

type StoredRows = Partial<Record<SiteSettingKey, unknown>>

const storageKey = "vp:site-settings"
const listeners = new Set<() => void>()
let rows: StoredRows = readStoredRows()
let current = buildSettings(rows)
let loading: Promise<void> | null = null

function readStoredRows(): StoredRows {
  try {
    const raw = globalThis.localStorage?.getItem(storageKey)
    return raw ? (JSON.parse(raw) as StoredRows) : {}
  } catch {
    return {}
  }
}

function buildSettings(source: StoredRows): SiteSettings {
  return Object.fromEntries(
    siteSettingKeys.map((key) => [key, parseSiteSetting(key, source[key])])
  ) as SiteSettings
}

function publish(next: StoredRows) {
  rows = next
  current = buildSettings(next)
  try {
    globalThis.localStorage?.setItem(storageKey, JSON.stringify(next))
  } catch {
    // Private mode or full storage: the in-memory copy still works for this visit.
  }
  for (const listener of listeners) listener()
}

/** Fetches once per visit; until then (or if the table is missing) the last stored copy or the defaults apply. */
export function loadSiteSettings() {
  loading ??= (async () => {
    if (!supabase) return
    const { data, error } = await supabase
      .from("site_settings")
      .select("key,value")
    if (error || !data) return
    publish(
      Object.fromEntries(
        (data as { key: string; value: unknown }[]).map((row) => [
          row.key,
          row.value,
        ])
      )
    )
  })().catch(() => undefined)
  return loading
}

export function getSiteSettings() {
  return current
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  void loadSiteSettings()
  return () => listeners.delete(listener)
}

export function useSiteSettings() {
  return useSyncExternalStore(subscribe, getSiteSettings)
}

export async function saveSiteSetting<Key extends SiteSettingKey>(
  key: Key,
  value: SiteSettings[Key]
) {
  if (!supabase)
    throw new Error("La conexión con Supabase no está configurada.")
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() })
  if (error) {
    throw new Error(
      error.code === "42501"
        ? "Tu cuenta no tiene permiso para cambiar la configuración."
        : error.code === "PGRST205" || error.code === "42P01"
          ? "Falta aplicar la migración de configuración en Supabase."
          : "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo."
    )
  }
  publish({ ...rows, [key]: value })
}

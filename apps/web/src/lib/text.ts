export const pendingLabel = "Por definir"

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("es-MX")
}

export function isPending(value: string | null | undefined) {
  const normalized = normalizeText(value ?? "")
  return !normalized || normalized === normalizeText(pendingLabel)
}

export function splitByNormalizedQuery(
  text: string,
  normalizedQuery: string
): readonly { text: string; match: boolean }[] {
  if (!normalizedQuery) return [{ text, match: false }]

  // Map normalized character indices back to source indices to keep original accents.
  const chars = Array.from(text)
  let normalized = ""
  const indexMap: number[] = []
  let sourceOffset = 0

  for (const ch of chars) {
    const clean = ch
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLocaleLowerCase("es-MX")
    for (let i = 0; i < clean.length; i += 1) {
      normalized += clean[i]
      indexMap.push(sourceOffset)
    }
    sourceOffset += ch.length
  }

  const start = normalized.indexOf(normalizedQuery)
  if (start === -1) return [{ text, match: false }]

  const matchStart = indexMap[start] ?? 0
  const lastNormIdx = start + normalizedQuery.length - 1
  const lastSourceOffset = indexMap[lastNormIdx] ?? text.length
  const matchEnd =
    lastSourceOffset < text.length
      ? lastSourceOffset +
        (Array.from(text.slice(lastSourceOffset))[0]?.length ?? 1)
      : text.length

  const parts: { text: string; match: boolean }[] = []
  if (matchStart > 0)
    parts.push({ text: text.slice(0, matchStart), match: false })
  parts.push({ text: text.slice(matchStart, matchEnd), match: true })
  if (matchEnd < text.length)
    parts.push({ text: text.slice(matchEnd), match: false })
  return parts
}

const lowercaseWords = new Set([
  "a",
  "al",
  "de",
  "del",
  "e",
  "el",
  "en",
  "la",
  "las",
  "los",
  "o",
  "para",
  "por",
  "u",
  "y",
])

/** Converts an all-caps title to the house title case; words with digits (GP12) stay as typed. */
export function fixShoutedTitle(value: string) {
  const letters = value.match(/\p{L}/gu) ?? []
  if (letters.length < 4 || /\p{Ll}/u.test(value)) return value

  return value
    .split(" ")
    .map((word, index) => {
      if (/\d/.test(word)) return word
      const lower = word.toLocaleLowerCase("es-MX")
      if (index > 0 && lowercaseWords.has(lower)) return lower
      return lower.replace(/\p{L}/u, (letter) =>
        letter.toLocaleUpperCase("es-MX")
      )
    })
    .join(" ")
}

const salaryAmount = /\d[\d.,]*/g
const salaryFiller = /\$|\s|-|–|\ba\b|\bmxn\b/giu
const currency = (cents: boolean) =>
  new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: 2,
  })

export const salaryExample = "$8,500 o $8,500 a $9,500"
export const formattedSalaryPattern =
  /^\$\d{1,3}(?:,\d{3})*(?:\.\d{2})?(?: a \$\d{1,3}(?:,\d{3})*(?:\.\d{2})?)?$/

function parseAmount(token: string) {
  const clean = token.replace(/[.,]$/, "")
  // "8.500" is a Mexican thousands separator typed with a dot.
  const normalized = /^\d{1,3}(?:\.\d{3})+$/.test(clean)
    ? clean.replace(/\./g, "")
    : clean.replace(/,/g, "")
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null
  const amount = Number(normalized)
  return amount > 0 ? amount : null
}

/** Returns "$8,500" or "$8,500 a $9,500", or null when the text is not just one or two amounts. */
export function formatSalaryText(value: string): string | null {
  const tokens = value.match(salaryAmount) ?? []
  if (tokens.length === 0 || tokens.length > 2) return null
  if (value.replace(salaryAmount, "").replace(salaryFiller, "") !== "") {
    return null
  }

  const amounts = tokens.map(parseAmount)
  if (amounts.some((amount) => amount === null)) return null
  const sorted = [...new Set(amounts as number[])].sort((a, b) => a - b)
  return sorted
    .map((amount) => `$${currency(!Number.isInteger(amount)).format(amount)}`)
    .join(" a ")
}

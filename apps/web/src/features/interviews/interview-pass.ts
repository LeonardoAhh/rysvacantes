/**
 * Interview pass as a PNG, drawn on canvas. Same content as Recruitment's workspace pass, turned into a
 * vertical ticket (body on top, stub below the perforation) so it reads full screen on a phone at the gate.
 * Colors and sizes come from the site tokens at draw time.
 */
import { companyLocation } from "@/lib/company-location"
import { formatLongDay, formatShortSlot, properName } from "./interview-format"

export type InterviewPassData = {
  fullName: string
  vacancyTitle: string
  date: string
  time: string
}

const copy = {
  header: "ViñoPlastic · Pase de entrevista",
  date: "Fecha y hora",
  host: "Acude con",
  hostName: "Departamento de Reclutamiento",
  location: "Ubicación",
  id: "Presenta tu INE original en caseta de vigilancia.",
  access: "Válido para un solo acceso · Personal e intransferible",
  stub: "Entrevista",
}

const scale = 3
const width = 360
const margin = 24
const stubHeight = 96
const notch = 10
const inner = width - margin * 2
const size = { sm: 14, base: 16, lg: 20, xl: 26 }
const weight = { regular: 400, semibold: 600, bold: 700 }

// The pass is a document shown at the gate: always the light palette, even on a dark device.
function tokens() {
  const probe = document.createElement("div")
  probe.dataset.theme = "light"
  probe.hidden = true
  document.body.append(probe)
  const style = getComputedStyle(probe)
  const read = (name: string) => style.getPropertyValue(name).trim()
  const palette = {
    paper: read("--color-canvas"),
    ink: read("--color-ink"),
    muted: read("--color-text-muted"),
    line: read("--color-hairline"),
    brand: read("--color-brand"),
    onBrand: read("--color-on-brand"),
    family: getComputedStyle(document.body).fontFamily || "sans-serif",
  }
  probe.remove()
  return palette
}

type Palette = ReturnType<typeof tokens>
type Block = { lines: string[]; px: number; weight: number; height: number }

function font(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  w: number,
  px: number
) {
  ctx.font = `${w} ${px}px ${p.family}`
}

/** Wraps text to `maxWidth`, cutting words that are wider than a whole line. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((word) => {
      if (ctx.measureText(word).width <= maxWidth) return [word]
      const parts: string[] = []
      let part = ""
      for (const letter of word) {
        if (part && ctx.measureText(part + letter).width > maxWidth) {
          parts.push(part)
          part = letter
        } else part += letter
      }
      return part ? [...parts, part] : parts
    })
  const lines: string[] = []
  let line = ""
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth) line = next
    else {
      if (line) lines.push(line)
      line = word
    }
  }
  return line ? [...lines, line] : lines.length ? lines : ["—"]
}

/** Shrinks from `px` to `minPx` until the text fits in `maxLines`. */
function fit(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  text: string,
  w: number,
  px: number,
  minPx = px,
  maxLines = 3,
  leading = 1.4
): Block {
  for (let current = px; ; current--) {
    font(ctx, p, w, current)
    const lines = wrap(ctx, text, inner)
    if (lines.length <= maxLines || current <= minPx)
      return { lines, px: current, weight: w, height: current * leading }
  }
}

function draw(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  block: Block,
  y: number,
  color: string
) {
  ctx.fillStyle = color
  font(ctx, p, block.weight, block.px)
  block.lines.forEach((line, i) =>
    ctx.fillText(line, margin, y + i * block.height)
  )
  return y + block.lines.length * block.height
}

function rule(ctx: CanvasRenderingContext2D, p: Palette, y: number) {
  ctx.strokeStyle = p.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(margin, y)
  ctx.lineTo(width - margin, y)
  ctx.stroke()
}

/** Draws the body and returns where it ends; a first pass only measures. */
function body(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  data: InterviewPassData
) {
  const label = (text: string) => fit(ctx, p, text, weight.semibold, size.sm)
  const strong = (text: string) => fit(ctx, p, text, weight.semibold, size.base)
  let y = draw(ctx, p, label(copy.header), margin, p.muted) + 8
  y = draw(
    ctx,
    p,
    fit(
      ctx,
      p,
      properName(data.fullName),
      weight.bold,
      size.xl,
      size.lg,
      3,
      1.2
    ),
    y,
    p.ink
  )
  y = draw(
    ctx,
    p,
    fit(ctx, p, data.vacancyTitle, weight.regular, size.base, size.sm, 2),
    y + 4,
    p.muted
  )

  const rows: [string, string, string?][] = [
    [copy.date, `${formatLongDay(data.date)} · ${data.time}`],
    [copy.host, copy.hostName],
    [
      copy.location,
      companyLocation.industrialPark,
      `${companyLocation.street}, ${companyLocation.locality}, ${companyLocation.state}`,
    ],
  ]
  for (const [name, value, detail] of rows) {
    y += 16
    rule(ctx, p, y)
    y = draw(ctx, p, label(name), y + 12, p.muted)
    y = draw(ctx, p, strong(value), y, p.ink)
    if (detail)
      y = draw(ctx, p, fit(ctx, p, detail, weight.regular, size.sm), y, p.muted)
  }
  y += 16
  rule(ctx, p, y)
  y = draw(
    ctx,
    p,
    fit(ctx, p, copy.id, weight.semibold, size.sm),
    y + 12,
    p.ink
  )
  return (
    draw(
      ctx,
      p,
      fit(ctx, p, copy.access, weight.regular, size.sm),
      y + 4,
      p.muted
    ) + margin
  )
}

function context(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("No pudimos generar tu pase.")
  ctx.scale(scale, scale)
  ctx.textBaseline = "top"
  return ctx
}

export async function createInterviewPass(
  data: InterviewPassData
): Promise<Blob> {
  await document.fonts.ready
  const p = tokens()
  const canvas = document.createElement("canvas")
  canvas.width = width * scale
  canvas.height = 800 * scale
  const bodyHeight = Math.ceil(body(context(canvas), p, data))
  const height = bodyHeight + stubHeight

  canvas.height = height * scale
  const ctx = context(canvas)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(0, 0, width, height, 16)
  ctx.clip()
  ctx.fillStyle = p.paper
  ctx.fillRect(0, 0, width, height)
  body(ctx, p, data)

  // Stub: the short date is what the gate looks for.
  ctx.fillStyle = p.brand
  ctx.fillRect(0, bodyHeight, width, stubHeight)
  ctx.fillStyle = p.onBrand
  font(ctx, p, weight.semibold, size.sm)
  ctx.fillText(copy.stub, margin, bodyHeight + 24)
  font(ctx, p, weight.bold, size.lg)
  ctx.fillText(formatShortSlot(data.date, data.time), margin, bodyHeight + 48)
  ctx.restore()

  ctx.strokeStyle = p.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(0.5, 0.5, width - 1, height - 1, 16)
  ctx.stroke()

  // Perforation notches are cut out of the ticket.
  ctx.globalCompositeOperation = "destination-out"
  for (const x of [0, width]) {
    ctx.beginPath()
    ctx.arc(x, bodyHeight, notch, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = "source-over"
  ctx.strokeStyle = p.onBrand
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(notch + 4, bodyHeight + 0.5)
  ctx.lineTo(width - notch - 4, bodyHeight + 0.5)
  ctx.stroke()

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("No pudimos generar tu pase.")),
      "image/png"
    )
  )
}

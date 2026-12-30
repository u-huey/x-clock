// Vẽ ảnh 1600x900 để đăng lên X, dùng đúng màu và font đang hiện trên trang.

import {
  AXIS_HOURS,
  SLOTS_PER_HOUR,
  SLOT_MINUTES,
  inWindow,
  inkOf,
  slotLabel,
} from "./grid"
import {
  WINDOW_LENGTH,
  bestWindow,
  capitalize,
  countByHour,
  countBySlot,
  formatMinutes,
  roast,
  zoneCity,
} from "./hours"
import { loadImage } from "./image"
import type { Person } from "./source"
import { TICK_PATH } from "./verified"

type Ctx = CanvasRenderingContext2D
type TextStyle = {
  size: number
  weight?: number
  color?: string
  align?: CanvasTextAlign
}

const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()

function text(ctx: Ctx, value: string, x: number, y: number, style: TextStyle) {
  ctx.font = `${style.weight ?? 500} ${style.size}px ${getComputedStyle(document.body).fontFamily}`
  ctx.fillStyle = style.color ?? token("--foreground")
  ctx.textAlign = style.align ?? "left"
  ctx.fillText(value, x, y)
}

function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

const CELL = { width: 48, height: 64, radius: 7 }

// Một ô gạch chéo. ink là phần được tô, từ 0 đến 1.
function drawCell(ctx: Ctx, x: number, y: number, ink: number) {
  const { width, height, radius } = CELL
  const step = 14
  const alpha = ctx.globalAlpha
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.clip()
  ctx.globalAlpha = ink === 1 ? alpha : alpha * 0.2
  ctx.fillRect(x, y, width, height)
  if (ink < 1) {
    ctx.globalAlpha = alpha
    ctx.strokeStyle = ctx.fillStyle
    ctx.lineWidth = ink * step * Math.SQRT1_2 // nét nghiêng 45 độ
    ctx.beginPath()
    for (let from = -height; from <= width; from += step) {
      ctx.moveTo(x + from - 5, y + height + 5)
      ctx.lineTo(x + from + height + 5, y - 5)
    }
    ctx.stroke()
  }
  ctx.restore()
}

// Lưới 24 giờ x 6 ô 10 phút kèm nhãn, góc trên trái ở (0, 0)
function drawGrid(ctx: Ctx, slots: number[], start: number) {
  const [left, stepX, stepY] = [62, 56.8, 73]
  const max = Math.max(...slots)
  const label = { size: 24, color: token("--muted-foreground") }
  const rowTop = (row: number) => (SLOTS_PER_HOUR - 1 - row) * stepY

  slots.forEach((count, slot) => {
    const hour = Math.floor(slot / SLOTS_PER_HOUR)
    const best = inWindow(hour, start)
    const x = Math.round(left + hour * stepX) // toạ độ nguyên thì cạnh ô mới sắc
    const y = rowTop(slot % SLOTS_PER_HOUR)
    if (count > 0) {
      ctx.fillStyle = token(best ? "--best" : "--primary")
      ctx.globalAlpha = best ? 1 : 0.45
      drawCell(ctx, x, y, inkOf(count, max))
    } else {
      ctx.fillStyle = token(best ? "--best" : "--muted")
      ctx.globalAlpha = best ? 0.1 : 0.6
      box(ctx, x, y, CELL.width, CELL.height, CELL.radius)
    }
  })
  ctx.globalAlpha = 1
  for (let row = 0; row < SLOTS_PER_HOUR; row++)
    text(ctx, slotLabel(row), 0, rowTop(row) + 40, label)
  for (const hour of AXIS_HOURS)
    text(
      ctx,
      capitalize(formatMinutes(hour * 60)),
      left + hour * stepX,
      472,
      label
    )
}

// Ảnh đại diện tròn, tâm ở (0, 0)
function drawAvatar(ctx: Ctx, image: HTMLImageElement | null, handle: string) {
  const r = 75
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fillStyle = token("--muted")
  ctx.fill()
  ctx.clip()
  if (image) ctx.drawImage(image, -r, -r, r * 2, r * 2)
  else text(ctx, handle[0].toUpperCase(), 0, 22, { size: 64, align: "center" })
  ctx.restore()
}

// Tên, tick rồi @username trên một dòng. Tên quá dài thì cắt bớt.
function drawName(ctx: Ctx, person: Person, x: number, y: number) {
  let name = person.name
  text(ctx, "", x, y, { size: 36, weight: 600 }) // đặt font trước khi đo
  while (ctx.measureText(name).width > 700)
    name = `${[...name].slice(0, -2).join("")}…`
  text(ctx, name, x, y, { size: 36, weight: 600 })
  let end = x + ctx.measureText(name).width + 10

  if (person.verified) {
    ctx.save()
    ctx.translate(end, y - 31)
    ctx.scale(1.6, 1.6)
    ctx.fillStyle = "white"
    ctx.beginPath()
    ctx.arc(12, 12, 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = token(`--verified-${person.verified}`)
    ctx.fill(new Path2D(TICK_PATH))
    ctx.restore()
    end += 50
  }
  text(ctx, `@${person.handle}`, end + 4, y, {
    size: 32,
    color: token("--muted-foreground"),
  })
}

export async function drawShareCard(
  person: Person,
  timeZone: string
): Promise<HTMLCanvasElement> {
  const image = await loadImage(person.avatar)
  const canvas = document.createElement("canvas")
  canvas.width = 1600
  canvas.height = 900
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("This browser can't draw the image.")

  const counts = countByHour(person.timestamps, timeZone)
  const start = bestWindow(counts)
  const from = capitalize(formatMinutes(start * 60))
  const to = formatMinutes((start + WINDOW_LENGTH) * 60)
  const muted = token("--muted-foreground")

  ctx.fillStyle = token("--card")
  ctx.fillRect(0, 0, 1600, 900)

  ctx.save()
  ctx.translate(165, 165)
  drawAvatar(ctx, image, person.handle)
  ctx.restore()
  drawName(ctx, person, 280, 125)
  text(ctx, `${from} to ${to}`, 275, 230, {
    size: 100,
    weight: 600,
    color: token("--best"),
  })
  const note = { size: 28, color: muted, align: "right" } as const
  text(ctx, "Best time to catch them", 1508, 190, note)
  text(ctx, `${zoneCity(timeZone)} time`, 1508, 230, note)

  ctx.save()
  ctx.translate(90, 285)
  drawGrid(ctx, countBySlot(person.timestamps, timeZone, SLOT_MINUTES), start)
  ctx.restore()

  text(ctx, roast(counts), 90, 840, { size: 38 })
  return canvas
}

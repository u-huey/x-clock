// Tính toán giờ giấc. Không mạng, không giao diện.

export const WINDOW_LENGTH = 3

function clockIn(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(date)
  const read = (type: "hour" | "minute") =>
    Number(parts.find((p) => p.type === type)?.value)
  return { hour: read("hour"), minute: read("minute") }
}

// [giây unix] -> 24 ô, ô số 21 là số post đăng từ 21:00 đến 21:59.
export function countByHour(timestamps: number[], timeZone: string): number[] {
  const counts = Array<number>(24).fill(0)
  for (const t of timestamps)
    counts[clockIn(timeZone, new Date(t * 1000)).hour]++
  return counts
}

// [giây unix] -> số post trong từng khoảng `size` phút của ngày.
// size = 10 -> 144 ô, ô số 1 là từ 00:10 đến 00:19.
export function countBySlot(
  timestamps: number[],
  timeZone: string,
  size: number
): number[] {
  const counts = Array<number>(1440 / size).fill(0)
  for (const t of timestamps) {
    const { hour, minute } = clockIn(timeZone, new Date(t * 1000))
    counts[Math.floor((hour * 60 + minute) / size)]++
  }
  return counts
}

// Giờ bắt đầu của 3 tiếng liền nhau có nhiều post nhất (tính cả vòng qua nửa đêm).
export function bestWindow(counts: number[]): number {
  const sumFrom = (start: number) =>
    Array.from(
      { length: WINDOW_LENGTH },
      (_, i) => counts[(start + i) % 24]
    ).reduce((a, b) => a + b, 0)
  const starts = counts.map((_, hour) => hour)
  return starts.reduce(
    (best, hour) => (sumFrom(hour) > sumFrom(best) ? hour : best),
    0
  )
}

// Đổi giờ giữa hai nơi, trả về phút trong ngày.
// convertHour(21, "Asia/Ho_Chi_Minh", "Europe/London") -> 840, tức 2 PM (mùa đông)
export function convertHour(
  hour: number,
  fromZone: string,
  toZone: string,
  now = new Date()
): number {
  const minutes = (c: { hour: number; minute: number }) =>
    c.hour * 60 + c.minute
  const shift = minutes(clockIn(toZone, now)) - minutes(clockIn(fromZone, now))
  return (((hour * 60 + shift) % 1440) + 1440) % 1440
}

// 1260 -> "9 PM", 870 -> "2:30 PM". 12 AM và 12 PM hay bị nhầm nên viết thành chữ.
export function formatMinutes(total: number): string {
  const t = ((total % 1440) + 1440) % 1440
  if (t === 0) return "midnight"
  if (t === 720) return "noon"
  const hour = Math.floor(t / 60)
  const minute = t % 60
  const minutes = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`
  return `${hour % 12 || 12}${minutes} ${hour < 12 ? "AM" : "PM"}`
}

// "noon" -> "Noon", dùng khi giờ đứng một mình
export function capitalize(text: string): string {
  return text[0].toUpperCase() + text.slice(1)
}

// "America/New_York" -> "New York"
export function zoneCity(timeZone: string): string {
  return (timeZone.split("/").pop() ?? timeZone).replaceAll("_", " ")
}

// Số ngày từ post cũ nhất đến post mới nhất, ít nhất là 1.
export function daysCovered(timestamps: number[]): number {
  return Math.max(
    1,
    Math.ceil((Math.max(...timestamps) - Math.min(...timestamps)) / 86400)
  )
}

// Một câu trêu dựa trên số liệu thật.
export function roast(counts: number[]): string {
  const total = counts.reduce((a, b) => a + b, 0)
  const share = (from: number, to: number) =>
    counts.slice(from, to).reduce((a, b) => a + b, 0) / total
  const percent = (x: number) => Math.round(x * 100)
  const activeHours = counts.filter((n) => n > 0).length

  if (share(1, 5) >= 0.12)
    return `${percent(share(1, 5))}% of posts land between 1 and 5 AM. Go to bed.`
  if (activeHours >= 20)
    return `Active in ${activeHours} of 24 hours. When do you sleep?`
  if (share(9, 17) >= 0.5)
    return `${percent(share(9, 17))}% of posts are from 9 to 5. Does your boss know?`
  if (share(5, 9) >= 0.25)
    return `${percent(share(5, 9))}% of posts before 9 AM. Suspiciously healthy.`
  return `Quiet for ${24 - activeHours} hours of the day. Almost a normal person.`
}

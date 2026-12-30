// Danh sách nước và thành phố để chọn, mỗi nơi gắn với một múi giờ.

import { zoneCity } from "./hours"
import data from "./places-data.json"

export type Place = { country: string; zone: string; also?: string }

export const PLACES: Place[] = data

const manyZones = new Set(
  PLACES.filter((p, i) => PLACES[i - 1]?.country === p.country).map(
    (p) => p.country
  )
)

// "Vietnam", nhưng "United States, New York" vì nước này có nhiều múi giờ.
export function placeLabel(place: Place): string {
  return manyZones.has(place.country)
    ? `${place.country}, ${zoneCity(place.zone)}`
    : place.country
}

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()

const words = (text: string) =>
  plain(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)

const searchable = PLACES.map((place) => ({
  place,
  words: words(`${place.country} ${place.also ?? ""} ${zoneCity(place.zone)}`),
}))

// Tìm theo đầu từ của tên nước, tên khác của nước, hoặc thành phố. Không cần gõ dấu.
// Khớp trọn từ đứng trước: "uk" ra United Kingdom rồi mới tới Ukraine.
export function searchPlaces(query: string): Place[] {
  const typed = words(query)
  const found = searchable.filter((item) =>
    typed.every((t) => item.words.some((w) => w.startsWith(t)))
  )
  const isExact = (item: (typeof searchable)[number]) =>
    typed.every((t) => item.words.includes(t))
  return [
    ...found.filter(isExact),
    ...found.filter((item) => !isExact(item)),
  ].map((item) => item.place)
}

// Một múi giờ có thể có hai tên, ví dụ Asia/Saigon và Asia/Ho_Chi_Minh.
const canonical = (zone: string) =>
  new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone

export function placeOfZone(zone: string): Place {
  return (
    PLACES.find((p) => p.zone === zone) ??
    PLACES.find((p) => canonical(p.zone) === canonical(zone)) ?? {
      country: zoneCity(zone),
      zone,
    }
  )
}

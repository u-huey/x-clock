// Tạo lib/places-data.json từ bảng múi giờ IANA có sẵn trên macOS/Linux. Chạy: bun scripts/make-places.mjs
import { readFileSync, writeFileSync } from "node:fs"

const names = new Intl.DisplayNames("en", { type: "region" })
const offset = (zone, month) =>
  new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "longOffset" })
    .formatToParts(new Date(Date.UTC(2026, month, 15)))
    .find((part) => part.type === "timeZoneName").value

// Tên khác mà người ta hay gõ khi tìm nước.
const ALIASES = {
  US: "USA America",
  GB: "UK Britain England",
  AE: "UAE",
  KR: "Korea",
  TR: "Turkey",
  VN: "Viet Nam Saigon",
  CZ: "Czech Republic",
}

// Thành phố lớn được xét trước, vì bảng gốc xếp theo địa lý.
const BIG = [
  "America/Sao_Paulo",
  "America/Manaus",
  "Australia/Sydney",
  "America/Toronto",
  "America/Vancouver",
  "Europe/Moscow",
  "Europe/Kyiv",
  "Asia/Jakarta",
  "America/Mexico_City",
  "Asia/Shanghai",
  "Asia/Almaty",
  "Europe/Madrid",
  "Europe/Lisbon",
  "America/Argentina/Buenos_Aires",
  "America/Santiago",
  "Africa/Kinshasa",
]
const rows = readFileSync("/usr/share/zoneinfo/zone.tab", "utf8")
  .split("\n")
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => line.split("\t"))
  .sort((a, b) => BIG.includes(b[2]) - BIG.includes(a[2]))

// Trong một nước, chỉ giữ một thành phố cho mỗi kiểu giờ.
const seen = new Set()
const places = []
for (const [code, , zone] of rows) {
  const key = [code, offset(zone, 0), offset(zone, 6)].join()
  if (seen.has(key)) continue
  seen.add(key)
  places.push({
    country: names.of(code),
    zone,
    ...(ALIASES[code] && { also: ALIASES[code] }),
  })
}
places.sort((a, b) => a.country.localeCompare(b.country, "en"))
writeFileSync(
  new URL("../lib/places-data.json", import.meta.url),
  "[\n" + places.map((p) => "  " + JSON.stringify(p)).join(",\n") + "\n]\n"
)

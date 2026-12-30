// Đoán một người sống ở múi giờ nào, từ nơi X ghi và từ giờ họ ít đăng bài.

import { countByHour } from "./hours"
import { PLACES, placeOfZone, type Place } from "./places"
import type { Region } from "./source"

// "country": X ghi rõ nước và nước đó chỉ có một múi giờ.
// "region": X cho biết nước hoặc vùng, giờ ngủ chọn nốt múi giờ.
// "sleep": chỉ dựa vào giờ ngủ, dễ sai.
export type Guess = {
  place: Place
  basis: "country" | "region" | "sleep"
  verified: boolean
}

// Vùng, hoặc nước rộng có nhiều múi giờ: chỉ xét vài nơi đông dân, nơi đông nhất đứng trước.
const BIG_CITIES: Record<string, string[]> = {
  "United States": [
    "America/New_York",
    "America/Los_Angeles",
    "America/Chicago",
    "America/Denver",
  ],
  Canada: ["America/Toronto", "America/Vancouver", "America/Edmonton"],
  Brazil: ["America/Sao_Paulo", "America/Manaus"],
  Australia: ["Australia/Sydney", "Australia/Perth"],
  Russia: ["Europe/Moscow", "Asia/Yekaterinburg", "Asia/Novosibirsk"],
  Europe: ["Europe/Paris", "Europe/London", "Europe/Kyiv"],
  Africa: ["Africa/Lagos", "Africa/Johannesburg", "Africa/Nairobi"],
  "South Asia": ["Asia/Kolkata", "Asia/Karachi", "Asia/Dhaka"],
  "West Asia": ["Asia/Dubai", "Asia/Riyadh"],
}

const ANYWHERE = [
  "America/New_York",
  "America/Los_Angeles",
  "America/Chicago",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Istanbul",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Ho_Chi_Minh",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
]

// 22 giờ đến 6 giờ sáng. Thử trên 15 tài khoản biết chỗ ở thì khung này đoán sát nhất.
const QUIET_HOURS = [22, 23, 0, 1, 2, 3, 4, 5]

// Nơi mà người này đăng ít nhất vào ban đêm. Bằng nhau thì lấy nơi đứng trước.
function bestBySleep(places: Place[], timestamps: number[]): Place {
  const nightPosts = (place: Place) => {
    const counts = countByHour(timestamps, place.zone)
    return QUIET_HOURS.reduce((sum, hour) => sum + counts[hour], 0)
  }
  const scored = places.map((place) => ({ place, night: nightPosts(place) }))
  return scored.reduce((best, next) => (next.night < best.night ? next : best))
    .place
}

export function guessPlace(region: Region | null, timestamps: number[]): Guess {
  const verified = region?.verified ?? false
  const cities = BIG_CITIES[region?.name ?? ""]?.map(placeOfZone)
  const candidates =
    cities ?? PLACES.filter((place) => place.country === region?.name)

  if (candidates.length === 1)
    return { place: candidates[0], basis: "country", verified }
  if (candidates.length > 1)
    return {
      place: bestBySleep(candidates, timestamps),
      basis: "region",
      verified,
    }
  return {
    place: bestBySleep(ANYWHERE.map(placeOfZone), timestamps),
    basis: "sleep",
    verified: false,
  }
}

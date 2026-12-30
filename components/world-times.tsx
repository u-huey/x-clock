import { MoonIcon, SunIcon } from "lucide-react"

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import {
  WINDOW_LENGTH,
  capitalize,
  convertHour,
  formatMinutes,
  zoneCity,
} from "@/lib/hours"
import { cn } from "@/lib/utils"

const CITIES = ["America/Los_Angeles", "Europe/London", "Asia/Tokyo"]

type Props = { start: number; zone: string; myZone: string }

// Khung giờ nên gặp, đổi sang giờ của người xem và vài thành phố lớn. Tối đa 3 ô.
export function WorldTimes({ start, zone, myZone }: Props) {
  const places = [...new Set([myZone, ...CITIES])]
    .filter((place) => place !== zone)
    .slice(0, 3)

  return (
    <ItemGroup className="grid gap-2 @lg:grid-cols-3">
      {places.map((place) => {
        const from = convertHour(start, zone, place)
        const to = from + WINDOW_LENGTH * 60
        const isMe = place === myZone
        const middle = ((from + to) / 2) % 1440
        const isDay = middle >= 6 * 60 && middle < 18 * 60
        return (
          <Item
            key={place}
            role="listitem"
            size="sm"
            variant={isMe ? "muted" : "outline"}
          >
            <ItemMedia variant="icon">
              {isDay ? <SunIcon /> : <MoonIcon />}
            </ItemMedia>
            <ItemContent>
              <ItemDescription>
                {isMe ? `Your time, ${zoneCity(place)}` : zoneCity(place)}
              </ItemDescription>
              <ItemTitle className={cn("tabular-nums", isMe && "text-best")}>
                {capitalize(formatMinutes(from))} to {formatMinutes(to)}
              </ItemTitle>
            </ItemContent>
          </Item>
        )
      })}
    </ItemGroup>
  )
}

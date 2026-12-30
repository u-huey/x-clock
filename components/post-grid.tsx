"use client"

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  AXIS_HOURS,
  SLOTS_PER_HOUR,
  SLOT_MINUTES,
  inWindow,
  inkOf,
  slotLabel,
} from "@/lib/grid"
import { capitalize, formatMinutes } from "@/lib/hours"
import { cn } from "@/lib/utils"

const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
const ROWS = Array.from({ length: SLOTS_PER_HOUR }, (_, row) => row)

const slotRange = (slot: number) =>
  `${capitalize(formatMinutes(slot * SLOT_MINUTES))} to ${formatMinutes((slot + 1) * SLOT_MINUTES)}`
const postCount = (count: number) =>
  `${count || "No"} ${count === 1 ? "post" : "posts"}`

type Props = {
  slots: number[] // 144 số, mỗi số là số post trong 10 phút
  start: number
  label: string
}

// Cột là giờ, ô từ dưới lên là phút :00 đến :50. Nét gạch dày là nhiều post, giờ nên gặp có màu riêng.
// Rê chuột hoặc chạm vào ô để xem số post.
export function PostGrid({ slots, start, label }: Props) {
  const max = Math.max(...slots)

  return (
    <Popover>
      {({ payload }) => {
        const active = typeof payload === "number" ? payload : 0
        return (
          <div
            role="group"
            aria-label={label}
            className="grid grid-cols-[auto_1fr] gap-x-1.5 gap-y-2 text-xs text-muted-foreground"
          >
            <div className="flex flex-col-reverse" aria-hidden>
              {ROWS.map((row) => (
                <span key={row} className="flex flex-1 items-center">
                  {slotLabel(row)}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-24">
              {HOURS.map((hour) => (
                <div key={hour} className="flex flex-col-reverse">
                  {ROWS.map((row) => {
                    const slot = hour * SLOTS_PER_HOUR + row
                    return (
                      <PopoverTrigger
                        key={slot}
                        openOnHover
                        delay={0}
                        payload={slot} // phải là số: object mới mỗi lần render sẽ làm Popover lặp vô hạn
                        tabIndex={-1} // không bắt người dùng bàn phím bấm Tab qua 144 ô
                        aria-label={`${slotRange(slot)}: ${postCount(slots[slot])}`}
                        className="group/cell p-px outline-none @lg:p-0.5"
                      >
                        <Cell
                          hour={hour}
                          row={row}
                          ink={inkOf(slots[slot], max)}
                          best={inWindow(hour, start)}
                        />
                      </PopoverTrigger>
                    )
                  })}
                </div>
              ))}
            </div>
            <div className="col-start-2 grid grid-cols-4 @lg:grid-cols-8">
              {AXIS_HOURS.map((hour) => (
                <span
                  key={hour}
                  className={cn("px-0.5", hour % 6 !== 0 && "hidden @lg:block")}
                >
                  {capitalize(formatMinutes(hour * 60))}
                </span>
              ))}
            </div>
            <PopoverContent
              side="top"
              initialFocus={false}
              className="w-auto px-3 py-2"
            >
              <PopoverHeader>
                <PopoverTitle>{slotRange(active)}</PopoverTitle>
                <PopoverDescription>
                  {postCount(slots[active])}
                </PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </div>
        )
      }}
    </Popover>
  )
}

type CellProps = { hour: number; row: number; ink: number; best: boolean }

// Một ô 10 phút. Không có post thì để mờ. Ở điện thoại ô cao gấp đôi cho dễ chạm.
function Cell({ hour, row, ink, best }: CellProps) {
  return (
    <span
      className={cn(
        "block aspect-1/2 overflow-hidden rounded-xs outline-foreground/70 group-hover/cell:outline-2 group-data-popup-open/cell:outline-2 @lg:aspect-square @lg:rounded-sm",
        ink === 0 && (best ? "bg-best/10" : "bg-muted/60"),
        ink > 0 && "block-drop hatch",
        ink > 0 &&
          (best ? "bg-best/20 text-best" : "bg-primary/10 text-primary/45"),
        ink === 1 && "hatch-solid",
        best && "hatch-flow"
      )}
      style={
        { "--hour": hour, "--row": row, "--ink": ink } as React.CSSProperties
      }
    />
  )
}

"use client"

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { AXIS_HOURS, BLOCKS, blockCount, inWindow } from "@/lib/bars"
import { inkAt } from "@/lib/hatch"
import { capitalize, formatMinutes } from "@/lib/hours"
import { cn } from "@/lib/utils"

const hourRange = (hour: number) =>
  `${capitalize(formatMinutes(hour * 60))} to ${formatMinutes(hour * 60 + 60)}`
const postCount = (count: number) =>
  `${count || "No"} ${count === 1 ? "post" : "posts"}`

type Props = { counts: number[]; start: number; label: string }

// 24 cột, mỗi cột là một giờ, cột cao là hay đăng. Giờ nên gặp có màu riêng.
// Rê chuột hoặc chạm vào cột để xem số post.
export function HourBars({ counts, start, label }: Props) {
  const max = Math.max(...counts)

  return (
    <Popover>
      {({ payload }) => {
        const active = typeof payload === "number" ? payload : 0
        return (
          <div role="group" aria-label={label} className="flex flex-col gap-2">
            <div className="grid grid-cols-24">
              {counts.map((count, hour) => (
                <PopoverTrigger
                  key={hour}
                  openOnHover
                  delay={0}
                  payload={hour} // phải là số: object mới mỗi lần render sẽ làm Popover lặp vô hạn
                  tabIndex={-1} // không bắt người dùng bàn phím bấm Tab qua 24 cột
                  aria-label={`${hourRange(hour)}: ${postCount(count)}`}
                  className="hatch-column px-px outline-none @lg:px-0.5"
                >
                  <Blocks
                    hour={hour}
                    filled={blockCount(count, max)}
                    best={inWindow(hour, start)}
                  />
                </PopoverTrigger>
              ))}
            </div>
            <div className="grid grid-cols-4 text-xs text-muted-foreground @lg:grid-cols-8">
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
                <PopoverTitle>{hourRange(active)}</PopoverTitle>
                <PopoverDescription>
                  {postCount(counts[active])}
                </PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </div>
        )
      }}
    </Popover>
  )
}

type BlocksProps = { hour: number; filled: number; best: boolean }

// Một cột: các ô gạch chéo xếp từ dưới lên, phần còn lại là ô mờ.
function Blocks({ hour, filled, best }: BlocksProps) {
  return (
    <span className="flex flex-col-reverse gap-0.5 @lg:gap-1">
      {Array.from({ length: BLOCKS }, (_, row) =>
        row < filled ? (
          <span
            key={row}
            className={cn(
              "block-drop hatch aspect-square overflow-hidden rounded-xs @lg:rounded-sm",
              best ? "bg-best/20 text-best" : "bg-primary/10 text-primary/45",
              row === filled - 1 ? "hatch-top" : best && "hatch-wave" // đỉnh cột đứng yên để vẫn đọc được chiều cao
            )}
            style={
              {
                "--hour": hour,
                "--row": row,
                "--ink": inkAt(filled - 1 - row),
              } as React.CSSProperties
            }
          />
        ) : (
          <span
            key={row}
            className={cn(
              "aspect-square rounded-xs @lg:rounded-sm",
              best ? "bg-best/10" : "bg-muted/60"
            )}
          />
        )
      )}
    </span>
  )
}

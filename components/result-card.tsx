"use client"

import { DownloadIcon } from "lucide-react"

import { PostGrid } from "@/components/post-grid"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { WorldTimes } from "@/components/world-times"
import { SLOT_MINUTES } from "@/lib/grid"
import {
  WINDOW_LENGTH,
  bestWindow,
  capitalize,
  countByHour,
  countBySlot,
  daysCovered,
  formatMinutes,
  roast,
  zoneCity,
} from "@/lib/hours"
import { downloadCanvas } from "@/lib/image"
import { drawShareCard } from "@/lib/share-card"
import type { Person } from "@/lib/source"

type Props = {
  person: Person
  zone: string
  myZone: string
}

// Kết quả của một người: giờ nên gặp, lưới giờ và phút, nút chia sẻ.
export function ResultCard({ person, zone, myZone }: Props) {
  const counts = countByHour(person.timestamps, zone)
  const start = bestWindow(counts)
  const from = formatMinutes(start * 60)
  const to = formatMinutes((start + WINDOW_LENGTH) * 60)
  const days = daysCovered(person.timestamps)
  const caption = `Want to catch me on X? I'm around ${from} to ${to} (${zoneCity(zone)} time).\n\nWhen are you online?`

  return (
    <Card className="@container max-sm:[--card-spacing:--spacing(4)]">
      <CardHeader>
        <CardDescription>Best time to catch them</CardDescription>
        <CardTitle className="text-3xl leading-tight font-semibold tracking-tight text-balance text-best sm:text-4xl">
          {capitalize(from)} to {to}
        </CardTitle>
      </CardHeader>
      <CardContent className="gap-6">
        <PostGrid
          slots={countBySlot(person.timestamps, zone, SLOT_MINUTES)}
          start={start}
          label={`@${person.handle} posts most from ${from} to ${to}, ${zoneCity(zone)} time`}
        />
        <div className="flex flex-col gap-1">
          <p className="text-lg font-medium text-balance">{roast(counts)}</p>
          <p className="text-muted-foreground">
            Based on the last {person.timestamps.length} photo and video posts,
            over {days} {days > 1 ? "days" : "day"}. Each block is{" "}
            {SLOT_MINUTES} minutes, and thicker lines mean more posts.
          </p>
        </div>
        <WorldTimes start={start} zone={zone} myZone={myZone} />
      </CardContent>
      <CardFooter className="flex-col gap-3 sm:flex-row">
        <Button
          className="w-full sm:w-auto"
          onClick={async () =>
            downloadCanvas(
              await drawShareCard(person, zone),
              `${person.handle}-hours.png`
            )
          }
        >
          <DownloadIcon data-icon="inline-start" />
          Download image
        </Button>
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          nativeButton={false}
          render={
            <a
              href={`https://x.com/intent/tweet?text=${encodeURIComponent(caption)}`}
              target="_blank"
              rel="noopener"
            />
          }
        >
          Post on X
        </Button>
      </CardFooter>
    </Card>
  )
}

// Chỗ giữ sẵn cho hai thẻ: người và kết quả.
export function ResultSkeleton() {
  return (
    <>
      <Card>
        <CardHeader className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-full" />
          <Skeleton className="h-10 w-40" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-5 w-2/3" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-14 w-56" />
        </CardHeader>
        <CardContent className="gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    </>
  )
}

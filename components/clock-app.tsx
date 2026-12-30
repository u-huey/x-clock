"use client"

import { use, useEffect, useEffectEvent, useState } from "react"
import { browser } from "react-dom"
import { CircleAlertIcon } from "lucide-react"

import { LookupForm } from "@/components/lookup-form"
import { ProfileCard } from "@/components/profile-card"
import { ResultCard, ResultSkeleton } from "@/components/result-card"
import { SiteHeader } from "@/components/site-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { guessPlace, type Guess } from "@/lib/guess"
import { placeLabel, placeOfZone, type Place } from "@/lib/places"
import { loadPosts, loadRegion, parseHandle, type Person } from "@/lib/source"
import { cn } from "@/lib/utils"

const EXAMPLES = ["rauchg", "dhh"]

// Câu dưới ô chọn nước: nói rõ nơi này do đâu mà có.
function placeHint(picked: Place | null, guess: Guess): string {
  if (picked) return `Showing ${placeLabel(picked)} time.`
  if (!guess.verified) return "A rough guess. Change it if it's wrong."
  if (guess.basis === "country")
    return `X lists this account in ${guess.place.country}.`
  return "Our best guess. Change it if it's wrong."
}

// Chỗ ghép: form -> lấy post -> thẻ kết quả.
export function ClockApp() {
  use(browser("Múi giờ và link ?u= chỉ trình duyệt mới biết."))

  const [myPlace] = useState(() =>
    placeOfZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
  )
  const [preset] = useState(() =>
    parseHandle(new URLSearchParams(location.search).get("u") ?? "")
  )

  const [picked, setPicked] = useState<Place | null>(null)
  const [found, setFound] = useState<{ person: Person; guess: Guess } | null>(
    null
  )
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(preset !== null)

  async function search(handle: string) {
    setLoading(true)
    setError("")
    try {
      const [person, region] = await Promise.all([
        loadPosts(handle),
        loadRegion(handle),
      ])
      // Nơi đã chọn là của người trước, sang người khác thì đoán lại.
      if (found && found.person.handle !== person.handle) setPicked(null)
      setFound({ person, guess: guessPlace(region, person.timestamps) })
    } catch (cause) {
      setFound(null)
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong. Try again."
      )
    } finally {
      setLoading(false)
    }
  }

  // Mở thẳng một người: /?u=levelsio
  const openPreset = useEffectEvent(() => {
    if (preset) void search(preset)
  })
  useEffect(() => {
    const timer = setTimeout(openPreset) // Strict Mode chạy effect hai lần, huỷ được lần đầu
    return () => clearTimeout(timer)
  }, [])

  const compact = loading || found !== null
  const place = picked ?? found?.guess.place

  return (
    <div
      className={cn("flex flex-1 flex-col gap-6", !compact && "justify-center")}
    >
      <div
        className={cn(
          "flex flex-col gap-6",
          compact ? "sm:flex-row sm:justify-between" : "items-center"
        )}
      >
        <SiteHeader compact={compact} />
        <LookupForm
          defaultHandle={preset ?? ""}
          loading={loading}
          examples={compact ? [] : EXAMPLES}
          onSearch={search}
        />
      </div>
      {error && !loading && (
        <Alert variant="destructive" className="mx-auto max-w-md">
          <CircleAlertIcon />
          <AlertTitle>Nothing to show this time</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {loading && <ResultSkeleton />}
      {!loading && found && place && (
        <>
          <ProfileCard
            person={found.person}
            place={place}
            placeHint={placeHint(picked, found.guess)}
            myPlace={myPlace}
            onPlaceChange={setPicked}
          />
          <ResultCard
            key={found.person.handle}
            person={found.person}
            zone={place.zone}
            myZone={myPlace.zone}
          />
        </>
      )}
    </div>
  )
}

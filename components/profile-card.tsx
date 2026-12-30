"use client"

import { PlacePicker } from "@/components/place-picker"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { VerifiedTick } from "@/components/verified-tick"
import type { Place } from "@/lib/places"
import type { Person } from "@/lib/source"

type Props = {
  person: Person
  place: Place
  placeHint: string
  myPlace: Place
  onPlaceChange: (place: Place) => void
}

// Người đang xem: ảnh, tên, tick, bio, và nơi họ ở (sửa được).
export function ProfileCard({
  person,
  place,
  placeHint,
  myPlace,
  onPlaceChange,
}: Props) {
  return (
    <Card className="@container max-sm:[--card-spacing:--spacing(4)]">
      <CardHeader className="flex flex-col gap-4 @2xl:flex-row @2xl:justify-between @2xl:gap-8">
        <div className="flex max-w-full min-w-0 flex-col gap-3">
          <a
            href={`https://x.com/${person.handle}`}
            target="_blank"
            rel="noopener"
            className="flex min-w-0 items-center gap-4"
          >
            <Avatar className="size-14">
              <AvatarImage src={person.avatar} alt="" />
              <AvatarFallback>{person.handle[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <CardTitle className="flex items-center gap-1 text-lg">
                <span className="truncate">{person.name}</span>
                {person.verified && <VerifiedTick type={person.verified} />}
              </CardTitle>
              <CardDescription className="truncate">
                @{person.handle}
              </CardDescription>
            </div>
          </a>
          {person.bio && (
            <p className="text-sm wrap-anywhere whitespace-pre-line">
              {person.bio}
            </p>
          )}
        </div>
        <Field className="@2xl:w-72 @2xl:shrink-0">
          <FieldLabel htmlFor="place" className="sr-only">
            Their country
          </FieldLabel>
          <PlacePicker id="place" value={place} onChange={onPlaceChange} />
          <FieldDescription>
            {placeHint}{" "}
            {place.zone !== myPlace.zone && (
              <Button
                variant="link"
                size="xs"
                className="h-auto px-0"
                onClick={() => onPlaceChange(myPlace)}
              >
                Use my time
              </Button>
            )}
          </FieldDescription>
        </Field>
      </CardHeader>
    </Card>
  )
}

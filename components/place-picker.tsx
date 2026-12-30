"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"
import { PLACES, placeLabel, searchPlaces, type Place } from "@/lib/places"

type Props = {
  id: string
  value: Place
  onChange: (place: Place) => void
}

// Gõ tên nước (hoặc thành phố) để chọn. Múi giờ đi kèm với nơi được chọn.
export function PlacePicker({ id, value, onChange }: Props) {
  const [query, setQuery] = useState("")

  return (
    <Combobox
      items={PLACES}
      filteredItems={searchPlaces(query)}
      inputValue={query}
      onInputValueChange={setQuery}
      autoHighlight
      value={value}
      itemToStringLabel={placeLabel}
      isItemEqualToValue={(a, b) =>
        a.zone === b.zone && a.country === b.country
      }
      onOpenChange={(open) => {
        if (open) setQuery("")
      }}
      onValueChange={(place) => {
        if (place) onChange(place)
      }}
    >
      <ComboboxTrigger
        id={id}
        render={<Button variant="outline" className="w-full justify-between" />}
      >
        <span className="truncate">{placeLabel(value)}</span>
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput showTrigger={false} placeholder="Type a country" />
        <ComboboxEmpty>No country found.</ComboboxEmpty>
        <ComboboxList>
          {(place: Place) => (
            <ComboboxItem key={`${place.country} ${place.zone}`} value={place}>
              {placeLabel(place)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

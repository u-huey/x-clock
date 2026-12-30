"use client"

import { useState } from "react"
import { AtSignIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { parseHandle } from "@/lib/source"

type Props = {
  defaultHandle: string
  loading: boolean
  examples: string[]
  onSearch: (handle: string) => void
}

// Ô nhập username. Chỉ gọi onSearch khi username hợp lệ.
export function LookupForm({
  defaultHandle,
  loading,
  examples,
  onSearch,
}: Props) {
  const [text, setText] = useState(defaultHandle)
  const [invalid, setInvalid] = useState(false)

  function search(value: string) {
    const handle = parseHandle(value)
    setText(value)
    setInvalid(!handle)
    if (handle) onSearch(handle)
  }

  return (
    <form
      noValidate
      className="flex w-full max-w-md flex-col items-center gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        search(text)
      }}
    >
      <Field data-invalid={invalid || undefined}>
        <FieldLabel htmlFor="handle" className="sr-only">
          X username
        </FieldLabel>
        <div className="flex gap-2">
          <InputGroup>
            <InputGroupInput
              id="handle"
              placeholder="username"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-invalid={invalid || undefined}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <InputGroupAddon>
              <AtSignIcon />
            </InputGroupAddon>
          </InputGroup>
          <Button type="submit" disabled={loading}>
            {loading && <Spinner data-icon="inline-start" />}
            {loading ? "Reading" : "Show"}
          </Button>
        </div>
        {invalid && (
          <FieldError>Enter an X username or a profile link.</FieldError>
        )}
      </Field>
      {examples.length > 0 && (
        <div className="flex flex-wrap items-center justify-center text-sm text-muted-foreground">
          Try
          {examples.map((handle) => (
            <Button
              key={handle}
              type="button"
              variant="link"
              size="sm"
              onClick={() => search(handle)}
            >
              @{handle}
            </Button>
          ))}
        </div>
      )}
    </form>
  )
}

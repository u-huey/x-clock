import { Suspense } from "react"

import { ClockApp } from "@/components/clock-app"
import { SiteHeader } from "@/components/site-header"

export default function Page() {
  return (
    <main className="mx-auto flex min-h-svh max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <Suspense
        fallback={
          <div className="flex flex-1 flex-col justify-center">
            <SiteHeader compact={false} />
          </div>
        }
      >
        <ClockApp />
      </Suspense>
      <footer className="text-center text-sm text-balance text-muted-foreground">
        Only public posts with photos or videos are counted. Replies and text
        posts are missing.
      </footer>
    </main>
  )
}

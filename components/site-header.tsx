import { cn } from "@/lib/utils"

// Tên trang: to ở màn đầu, thu nhỏ khi đã có kết quả.
export function SiteHeader({ compact }: { compact: boolean }) {
  return (
    <header className={cn("flex flex-col gap-3", !compact && "text-center")}>
      <h1
        className={cn(
          "font-semibold tracking-tight text-balance",
          compact ? "text-lg max-sm:sr-only" : "text-4xl sm:text-5xl"
        )}
      >
        When are you on X?
      </h1>
      {!compact && (
        <p className="text-balance text-muted-foreground">
          Enter a username. See when they post, and the best time to catch them.
        </p>
      )}
    </header>
  )
}

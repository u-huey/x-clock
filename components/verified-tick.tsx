import { TICK_PATH, type Verified } from "@/lib/verified"

const LABEL: Record<Verified, string> = {
  individual: "Verified account",
  organization: "Verified organization",
  government: "Verified government account",
}

// Tick xanh, vàng hoặc xám cạnh tên, giống trên X.
export function VerifiedTick({ type }: { type: Verified }) {
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={LABEL[type]}
      className="size-5 shrink-0"
    >
      <circle cx="12" cy="12" r="7" fill="white" />
      <path d={TICK_PATH} fill={`var(--verified-${type})`} />
    </svg>
  )
}

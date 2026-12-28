import { Avatar } from "@/components/ui/avatar"
import { semente } from "@/lib/identidade"
import { cn } from "@/lib/utils"

/** Pula os amarelos, que sumiriam no painel lateral. */
const cor = (n: number) => `hsl(${80 + ((n >>> 3) % 310)} 85% 74%)`

const BOCAS = [
  "M12 20q4 4 8 0", // sorriso
  "M12 21h8", // séria
  "M12 19.5q4 6 8 0z", // aberta
  "M13 20.5q4 2.5 7 -1.5", // sorriso de lado
]
const OLHOS = [
  { rx: 1.7, ry: 1.7 },
  { rx: 1.5, ry: 2.4 },
  { rx: 2.4, ry: 1.2 },
]

/** Cada pessoa ganha um rosto próprio, sempre o mesmo para o mesmo id. */
export function Rosto({ id, className }: { id: string; className?: string }) {
  const n = semente(id)
  const olho = OLHOS[(n >>> 5) % OLHOS.length]
  return (
    <Avatar className={cn("after:hidden", className)}>
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="size-full rounded-full"
      >
        <rect width="32" height="32" fill={cor(n)} />
        <g
          transform={`rotate(${((n >>> 8) % 25) - 12} 16 16)`}
          fill="#141414"
          stroke="#141414"
          strokeLinecap="round"
        >
          <ellipse cx="11.5" cy="13.5" {...olho} stroke="none" />
          <ellipse cx="20.5" cy="13.5" {...olho} stroke="none" />
          <path
            d={BOCAS[(n >>> 11) % BOCAS.length]}
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill={(n >>> 11) % BOCAS.length === 2 ? "#141414" : "none"}
          />
        </g>
      </svg>
    </Avatar>
  )
}

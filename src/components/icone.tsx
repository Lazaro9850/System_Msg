import type { ComponentProps } from "react"
import { HugeiconsIcon } from "@hugeicons/react"

/** Ícone da Hugeicons com o traço padrão do app. */
export function Icone(props: ComponentProps<typeof HugeiconsIcon>) {
  return <HugeiconsIcon strokeWidth={2} aria-hidden="true" {...props} />
}

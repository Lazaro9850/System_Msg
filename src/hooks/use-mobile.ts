import { useSyncExternalStore } from "react"

const consulta = window.matchMedia("(max-width: 767px)")

function assinar(avisar: () => void) {
  consulta.addEventListener("change", avisar)
  return () => consulta.removeEventListener("change", avisar)
}

/** Verdadeiro em telas de celular; a Sidebar do shadcn usa para virar gaveta. */
export function useIsMobile() {
  return useSyncExternalStore(assinar, () => consulta.matches)
}

import { useEffect, useRef } from "react"

import type { Mensagem } from "@/lib/mensagens"

/** Mostra no título da aba quantas mensagens chegaram enquanto ela estava escondida. */
export function useNaoLidas(mensagens: Mensagem[], meuId: string) {
  const vistaAte = useRef(0)

  useEffect(() => {
    const atualizar = () => {
      if (!document.hidden) vistaAte.current = Date.now()
      const novas = mensagens.filter(
        (msg) => msg.autorId !== meuId && msg.enviadaEm > vistaAte.current
      ).length
      document.title = novas > 0 ? `(${novas}) System Msg` : "System Msg"
    }
    if (vistaAte.current === 0) vistaAte.current = Date.now()
    atualizar()
    document.addEventListener("visibilitychange", atualizar)
    return () => document.removeEventListener("visibilitychange", atualizar)
  }, [mensagens, meuId])
}

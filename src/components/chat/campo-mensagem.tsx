import { useEffect, useRef, useState, type FormEvent } from "react"
import { PaperPlaneRightIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

const LIMITE = 500
const AVISAR_A_CADA = 1000

type CampoProps = {
  aoEnviar: (texto: string) => boolean
  avisarDigitando: (ativo: boolean) => void
}

export function CampoMensagem({ aoEnviar, avisarDigitando }: CampoProps) {
  const [texto, setTexto] = useState("")
  const campo = useRef<HTMLTextAreaElement>(null)
  const ultimoAviso = useRef(0)

  // No computador, dá para sair digitando. No celular, abriria o teclado à toa.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) campo.current?.focus()
  }, [])

  function mudar(valor: string) {
    setTexto(valor)
    if (!valor) {
      avisarDigitando(false)
      ultimoAviso.current = 0
    } else if (Date.now() - ultimoAviso.current > AVISAR_A_CADA) {
      avisarDigitando(true)
      ultimoAviso.current = Date.now()
    }
  }

  function enviar(evento?: FormEvent) {
    evento?.preventDefault()
    const limpo = texto.trim()
    if (limpo && aoEnviar(limpo)) mudar("")
    campo.current?.focus()
  }

  const restantes = LIMITE - texto.length

  return (
    <form onSubmit={enviar} className="flex items-end gap-3">
      <div className="relative min-w-0 flex-1">
        <label htmlFor="mensagem" className="sr-only">
          Mensagem
        </label>
        <Textarea
          id="mensagem"
          ref={campo}
          rows={1}
          value={texto}
          maxLength={LIMITE}
          placeholder="Escreva uma mensagem"
          className="max-h-36 min-h-12 resize-none bg-card px-4 py-3 text-base md:text-base"
          onChange={(evento) => mudar(evento.target.value)}
          onKeyDown={(evento) => {
            // Enter envia; Shift+Enter quebra a linha. isComposing: acentos e IME.
            if (
              evento.key === "Enter" &&
              !evento.shiftKey &&
              !evento.nativeEvent.isComposing
            ) {
              evento.preventDefault()
              enviar()
            }
          }}
        />
        {restantes <= 50 && (
          <span className="absolute right-3 -bottom-5 font-mono text-xs text-muted-foreground">
            {restantes}
          </span>
        )}
      </div>
      <Button
        type="submit"
        variant="acao"
        className="h-12 gap-2 px-4 text-base sm:px-6"
        aria-label="Enviar mensagem"
      >
        <span className="hidden sm:inline">Enviar</span>
        <PaperPlaneRightIcon weight="fill" className="size-5" />
      </Button>
    </form>
  )
}

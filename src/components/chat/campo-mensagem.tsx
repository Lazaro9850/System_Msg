import { useEffect, useRef, useState, type FormEvent } from "react"
import { Cancel01Icon, SentIcon, SmileIcon } from "@hugeicons/core-free-icons"

import { Icone } from "@/components/icone"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { EMOJIS } from "@/lib/emojis"
import type { Mensagem } from "@/lib/mensagens"

const LIMITE = 500
const AVISAR_A_CADA = 1000

const agora = () => Date.now()

type CampoProps = {
  respondendo: Mensagem | null
  aoCancelarResposta: () => void
  aoEnviar: (texto: string) => boolean
  avisarDigitando: (ativo: boolean) => void
}

export function CampoMensagem({
  respondendo,
  aoCancelarResposta,
  aoEnviar,
  avisarDigitando,
}: CampoProps) {
  const [texto, setTexto] = useState("")
  const [emojisAbertos, setEmojisAbertos] = useState(false)
  const campo = useRef<HTMLTextAreaElement>(null)
  const ultimoAviso = useRef(0)

  // No computador, dá para sair digitando. No celular, abriria o teclado à toa.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) campo.current?.focus()
  }, [])

  useEffect(() => {
    if (respondendo) campo.current?.focus()
  }, [respondendo])

  function mudar(valor: string) {
    setTexto(valor)
    if (!valor) {
      avisarDigitando(false)
      ultimoAviso.current = 0
    } else if (agora() - ultimoAviso.current > AVISAR_A_CADA) {
      avisarDigitando(true)
      ultimoAviso.current = agora()
    }
  }

  function inserir(emoji: string) {
    const inicio = campo.current?.selectionStart ?? texto.length
    const fim = campo.current?.selectionEnd ?? texto.length
    const novo = texto.slice(0, inicio) + emoji + texto.slice(fim)
    if (novo.length <= LIMITE) mudar(novo)
    setEmojisAbertos(false)
  }

  function enviar(evento?: FormEvent) {
    evento?.preventDefault()
    const limpo = texto.trim()
    if (limpo && aoEnviar(limpo)) mudar("")
    campo.current?.focus()
  }

  const restantes = LIMITE - texto.length

  return (
    <form
      onSubmit={enviar}
      className="mx-auto w-full max-w-4xl rounded-[1.75rem] border-2 bg-background focus-within:border-foreground"
    >
      {respondendo && (
        <div className="flex items-center gap-2 border-b-2 py-1.5 pr-1.5 pl-5">
          <p className="min-w-0 flex-1 truncate text-sm">
            Respondendo a{" "}
            <strong className="font-semibold">{respondendo.nome}</strong>:{" "}
            <span className="text-muted-foreground">{respondendo.texto}</span>
          </p>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Cancelar resposta"
            onClick={aoCancelarResposta}
          >
            <Icone icon={Cancel01Icon} />
          </Button>
        </div>
      )}
      <div className="flex items-end gap-1 p-1.5">
        <Popover open={emojisAbertos} onOpenChange={setEmojisAbertos}>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                className="size-11"
                aria-label="Escolher emoji"
              />
            }
          >
            <Icone icon={SmileIcon} className="size-6" />
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            finalFocus={campo}
            className="grid w-auto grid-cols-6 gap-0 p-2 sm:grid-cols-8"
          >
            {EMOJIS.map((emoji) => (
              <Button
                key={emoji}
                variant="ghost"
                className="size-11 text-2xl"
                onClick={() => inserir(emoji)}
              >
                {emoji}
              </Button>
            ))}
          </PopoverContent>
        </Popover>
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
          className="max-h-36 min-h-11 flex-1 resize-none rounded-none border-0 bg-transparent px-2 py-2.5 text-base shadow-none focus-visible:ring-0 md:text-base dark:bg-transparent"
          onChange={(evento) => mudar(evento.target.value)}
          onKeyDown={(evento) => {
            if (evento.key === "Escape" && respondendo) aoCancelarResposta()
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
          <span className="self-center px-1 text-sm text-muted-foreground tabular-nums">
            {restantes}
          </span>
        )}
        <Button type="submit" className="size-11" aria-label="Enviar mensagem">
          <Icone icon={SentIcon} className="size-5" />
        </Button>
      </div>
    </form>
  )
}

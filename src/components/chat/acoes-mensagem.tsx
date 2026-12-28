import { useState } from "react"
import {
  ArrowTurnBackwardIcon,
  Copy01Icon,
  Delete02Icon,
  MoreHorizontalIcon,
  SmileIcon,
} from "@hugeicons/core-free-icons"

import { Icone } from "@/components/icone"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { toast } from "@/components/ui/toast"
import { REACOES } from "@/lib/emojis"
import type { Mensagem } from "@/lib/mensagens"
import { cn } from "@/lib/utils"

export type Acoes = {
  aoReagir: (msg: Mensagem, emoji: string) => void
  aoResponder: (msg: Mensagem) => void
  aoApagar: (msg: Mensagem) => void
}

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto)
    toast.add({ type: "success", title: "Mensagem copiada" })
  } catch {
    toast.add({ type: "error", title: "Não foi possível copiar" })
  }
}

/** Reagir e mais opções. Com mouse, aparecem ao passar por cima da mensagem. */
export function AcoesMensagem({
  msg,
  minha,
  aoReagir,
  aoResponder,
  aoApagar,
}: Acoes & { msg: Mensagem; minha: boolean }) {
  const [reagindo, setReagindo] = useState(false)
  const trecho = msg.texto.slice(0, 40)
  return (
    <div
      className={cn(
        "flex shrink-0 text-muted-foreground transition-opacity pointer-fine:opacity-0 pointer-fine:group-hover/linha:opacity-100 pointer-fine:focus-within:opacity-100 pointer-fine:has-aria-expanded:opacity-100",
        minha && "flex-row-reverse"
      )}
    >
      <Popover open={reagindo} onOpenChange={setReagindo}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Reagir a: ${trecho}`}
            />
          }
        >
          <Icone icon={SmileIcon} className="size-5" />
        </PopoverTrigger>
        <PopoverContent
          side="top"
          className="w-auto flex-row gap-0.5 rounded-full p-1"
        >
          {REACOES.map(({ emoji, nome }) => (
            <Button
              key={emoji}
              variant="ghost"
              className="size-11 text-2xl"
              aria-label={`Reagir com ${nome}`}
              onClick={() => {
                aoReagir(msg, emoji)
                setReagindo(false)
              }}
            >
              {emoji}
            </Button>
          ))}
        </PopoverContent>
      </Popover>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Mais opções para: ${trecho}`}
            />
          }
        >
          <Icone icon={MoreHorizontalIcon} className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align={minha ? "end" : "start"} className="w-44">
          <DropdownMenuItem className="py-2.5" onClick={() => aoResponder(msg)}>
            <Icone icon={ArrowTurnBackwardIcon} />
            Responder
          </DropdownMenuItem>
          <DropdownMenuItem
            className="py-2.5"
            onClick={() => copiar(msg.texto)}
          >
            <Icone icon={Copy01Icon} />
            Copiar
          </DropdownMenuItem>
          {minha && (
            <DropdownMenuItem
              variant="destructive"
              className="py-2.5"
              onClick={() => aoApagar(msg)}
            >
              <Icone icon={Delete02Icon} />
              Apagar
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

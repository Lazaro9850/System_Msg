import { useState } from "react"
import { Delete02Icon } from "@hugeicons/core-free-icons"

import { Icone } from "@/components/icone"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export function LimparConversa({ aoLimpar }: { aoLimpar: () => void }) {
  const [aberto, setAberto] = useState(false)
  return (
    <AlertDialog open={aberto} onOpenChange={setAberto}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            className="h-11 px-3"
            aria-label="Limpar conversa"
          />
        }
      >
        <Icone icon={Delete02Icon} className="size-5" />
        <span className="hidden sm:inline">Limpar conversa</span>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-bold">
            Limpar a conversa?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base">
            As mensagens de todas as pessoas somem de todas as abas.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 text-base">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            className="h-11 text-base"
            onClick={() => {
              aoLimpar()
              setAberto(false)
            }}
          >
            Limpar conversa
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

import { BroomIcon } from "@phosphor-icons/react"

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
import { useState } from "react"

export function LimparConversa({ aoLimpar }: { aoLimpar: () => void }) {
  const [aberto, setAberto] = useState(false)
  return (
    <AlertDialog open={aberto} onOpenChange={setAberto}>
      <AlertDialogTrigger render={<Button variant="ghost" size="toque" />}>
        <BroomIcon />
        Limpar conversa
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold">
            Limpar a conversa?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base">
            As mensagens de todas as pessoas somem de todas as abas.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel size="toque">Cancelar</AlertDialogCancel>
          <AlertDialogAction
            size="toque"
            variant="destructive"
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

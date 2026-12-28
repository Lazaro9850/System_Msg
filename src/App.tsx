import { useCallback, useState, useSyncExternalStore } from "react"
import { UsersThreeIcon } from "@phosphor-icons/react"

import { CampoMensagem } from "@/components/chat/campo-mensagem"
import { Conversa } from "@/components/chat/conversa"
import { LimparConversa } from "@/components/chat/limpar-conversa"
import { BotaoTema, Painel } from "@/components/chat/painel"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast"
import { useNaoLidas } from "@/hooks/use-nao-lidas"
import { usePresenca } from "@/hooks/use-presenca"
import { carregarPessoa, salvarPessoa, type Pessoa } from "@/lib/identidade"
import {
  adicionar,
  assinar,
  limpar,
  listar,
  remover,
  restaurar,
  type Mensagem,
} from "@/lib/mensagens"

/** Executa uma ação que grava dados e avisa se o navegador bloquear. */
function tentar(acao: () => void) {
  try {
    acao()
    return true
  } catch (erro) {
    console.error(erro)
    toast.add({
      type: "error",
      title: "Não foi possível salvar",
      description: "Verifique se o navegador permite armazenamento local.",
    })
    return false
  }
}

function avisarComDesfazer(titulo: string, removidas: Mensagem[]) {
  const id = toast.add({
    title: titulo,
    timeout: 6000,
    actionProps: {
      children: "Desfazer",
      onClick: () => {
        tentar(() => restaurar(removidas))
        toast.close(id)
      },
    },
  })
}

function Marca() {
  return (
    <h1 className="text-2xl font-extrabold tracking-tight [font-stretch:118%]">
      System Msg
    </h1>
  )
}

export default function App() {
  const [eu, setEuEstado] = useState<Pessoa>(() => {
    const pessoa = carregarPessoa()
    salvarPessoa(pessoa)
    return pessoa
  })
  const setEu = useCallback((pessoa: Pessoa) => {
    salvarPessoa(pessoa)
    setEuEstado(pessoa)
  }, [])

  const mensagens = useSyncExternalStore(assinar, listar)
  const { outros, digitando, avisarDigitando } = usePresenca(eu, setEu)
  useNaoLidas(mensagens, eu.id)

  const painel = (
    <Painel
      eu={eu}
      outros={outros}
      aoRenomear={(nome) => setEu({ ...eu, nome })}
    />
  )

  return (
    <div className="mx-auto grid h-dvh max-w-[1400px] lg:grid-cols-[300px_minmax(0,1fr)]">
      {/* Lateral do aparelho, só em telas grandes */}
      <aside className="hidden flex-col gap-8 overflow-y-auto p-6 lg:flex">
        <div className="flex items-center justify-between">
          <Marca />
          <BotaoTema />
        </div>
        <div aria-hidden="true" className="h-[60px] grade-som opacity-60" />
        {painel}
      </aside>

      <main className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-3 p-3 sm:p-4 lg:pl-0">
        <header className="flex min-h-11 items-center justify-between gap-2">
          <div className="lg:hidden">
            <Marca />
          </div>
          <p className="hidden font-semibold lg:block">Conversa</p>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              {mensagens.length > 0 && (
                <LimparConversa
                  aoLimpar={() => {
                    const apagadas = mensagens
                    if (tentar(limpar))
                      avisarComDesfazer("Conversa limpa", apagadas)
                  }}
                />
              )}
            </div>
            <div className="flex gap-2 lg:hidden">
              <BotaoTema />
              <Sheet>
                <SheetTrigger
                  render={
                    <Button
                      variant="tecla"
                      size="toque"
                      aria-label={`Pessoas e nome, ${outros.length + 1} online`}
                    />
                  }
                >
                  <UsersThreeIcon className="size-5" />
                  {outros.length + 1}
                </SheetTrigger>
                <SheetContent className="bg-background">
                  <SheetHeader>
                    <SheetTitle className="text-lg font-bold">
                      Pessoas
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
                    {painel}
                    {mensagens.length > 0 && (
                      <div className="sm:hidden">
                        <LimparConversa
                          aoLimpar={() => {
                            const apagadas = mensagens
                            if (tentar(limpar))
                              avisarComDesfazer("Conversa limpa", apagadas)
                          }}
                        />
                      </div>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        <section
          aria-label="Conversa"
          className="tela relative flex min-h-0 flex-col overflow-hidden rounded-xl border-[6px] border-[var(--moldura)]"
        >
          <div className="flex min-h-0 flex-1 flex-col">
            <Conversa
              mensagens={mensagens}
              meuId={eu.id}
              sozinho={outros.length === 0}
              aoApagar={(msg) => {
                if (tentar(() => remover(msg.id)))
                  avisarComDesfazer("Mensagem apagada", [msg])
              }}
            />
          </div>
          <p
            role="status"
            className="h-8 truncate px-4 text-sm text-muted-foreground sm:px-6"
          >
            {digitando && `${digitando} está digitando...`}
          </p>
        </section>

        <div className="pb-1.5 lg:pb-3">
          <CampoMensagem
            avisarDigitando={avisarDigitando}
            aoEnviar={(texto) =>
              tentar(() => adicionar({ autorId: eu.id, nome: eu.nome, texto }))
            }
          />
        </div>
      </main>
    </div>
  )
}

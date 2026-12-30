import { useCallback, useState, useSyncExternalStore } from "react"

import { CampoMensagem } from "@/components/chat/campo-mensagem"
import { Conversa } from "@/components/chat/conversa"
import { LimparConversa } from "@/components/chat/limpar-conversa"
import { Painel } from "@/components/chat/painel"
import { Rosto } from "@/components/chat/rosto"
import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { toast } from "@/components/ui/toast"
import { useNaoLidas } from "@/hooks/use-nao-lidas"
import { usePresenca } from "@/hooks/use-presenca"
import { carregarPessoa, salvarPessoa, type Pessoa } from "@/lib/identidade"
import {
  adicionar,
  assinar,
  limpar,
  listar,
  reagir,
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

function resumo(outros: Pessoa[]) {
  if (outros.length === 0) return "Só você"
  if (outros.length === 1) return `Você e ${outros[0].nome}`
  return `Você, ${outros[0].nome} e mais ${outros.length - 1}`
}

function avisoDigitando(nomes: string[]) {
  if (nomes.length === 0) return ""
  if (nomes.length === 1) return `${nomes[0]} está digitando...`
  if (nomes.length === 2) return `${nomes.join(" e ")} estão digitando...`
  return `${nomes.length} pessoas estão digitando...`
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
  const [respondendo, setRespondendo] = useState<Mensagem | null>(null)

  const mensagens = useSyncExternalStore(assinar, listar)
  const { outros, digitando, avisarDigitando } = usePresenca(eu, setEu)
  useNaoLidas(mensagens, eu.id)

  function enviar(texto: string) {
    const resposta = respondendo
      ? { nome: respondendo.nome, texto: respondendo.texto.slice(0, 120) }
      : undefined
    const deuCerto = tentar(() =>
      adicionar({ autorId: eu.id, nome: eu.nome, texto, resposta })
    )
    if (deuCerto) setRespondendo(null)
    return deuCerto
  }

  return (
    <SidebarProvider
      className="h-dvh min-h-0"
      style={{ "--sidebar-width": "19rem" } as React.CSSProperties}
    >
      <Painel
        eu={eu}
        outros={outros}
        aoRenomear={(nome) => setEu({ ...eu, nome })}
      />
      <SidebarInset className="grid min-h-0 min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto]">
        <header className="flex h-16 items-center gap-2 border-b px-2 md:px-4">
          <h1 className="sr-only">System Msg</h1>
          <SidebarTrigger className="size-11" />
          <AvatarGroup>
            {[eu, ...outros].slice(0, 3).map((pessoa, indice) => (
              <Rosto key={`${pessoa.id}-${indice}`} id={pessoa.id} />
            ))}
            {outros.length > 2 && (
              <AvatarGroupCount>+{outros.length - 2}</AvatarGroupCount>
            )}
          </AvatarGroup>
          <div className="min-w-0 flex-1 pl-1">
            <p className="truncate leading-tight font-bold">{resumo(outros)}</p>
            <p
              role="status"
              className="truncate text-sm leading-tight text-muted-foreground"
            >
              {avisoDigitando(digitando)}
            </p>
          </div>
          {mensagens.length > 0 && (
            <LimparConversa
              aoLimpar={() => {
                const apagadas = mensagens
                if (tentar(limpar))
                  avisarComDesfazer("Conversa limpa", apagadas)
              }}
            />
          )}
        </header>

        <section aria-label="Conversa" className="flex min-h-0 flex-col">
          <Conversa
            mensagens={mensagens}
            eu={eu}
            outros={outros}
            aoReagir={(msg, emoji) =>
              tentar(() => reagir(msg.id, emoji, eu.id))
            }
            aoResponder={setRespondendo}
            aoApagar={(msg) => {
              if (tentar(() => remover(msg.id)))
                avisarComDesfazer("Mensagem apagada", [msg])
            }}
          />
        </section>

        <div className="px-3 pb-3 md:px-8 md:pb-5">
          <CampoMensagem
            respondendo={respondendo}
            aoCancelarResposta={() => setRespondendo(null)}
            avisarDigitando={avisarDigitando}
            aoEnviar={enviar}
          />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

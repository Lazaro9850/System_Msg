import { BrowsersIcon, TrashIcon } from "@phosphor-icons/react"

import { AvatarPessoa } from "@/components/chat/avatar-pessoa"
import { abrirOutraAba } from "@/components/chat/painel"
import { Bubble, BubbleContent, BubbleGroup } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Marker, MarkerContent } from "@/components/ui/marker"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageHeader,
} from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import type { Mensagem } from "@/lib/mensagens"

const JUNTAR_ATE = 5 * 60 * 1000 // mensagens seguidas em até 5 min formam um grupo

type Grupo = { mensagens: Mensagem[]; novoDia: boolean }

const dia = (instante: number) => new Date(instante).toDateString()

function agrupar(mensagens: Mensagem[]): Grupo[] {
  const grupos: Grupo[] = []
  let anterior: Mensagem | undefined
  for (const msg of mensagens) {
    const novoDia = !anterior || dia(anterior.enviadaEm) !== dia(msg.enviadaEm)
    const continua =
      anterior &&
      !novoDia &&
      anterior.autorId === msg.autorId &&
      anterior.nome === msg.nome &&
      msg.enviadaEm - anterior.enviadaEm < JUNTAR_ATE
    if (continua) grupos.at(-1)!.mensagens.push(msg)
    else grupos.push({ mensagens: [msg], novoDia })
    anterior = msg
  }
  return grupos
}

function rotuloDia(instante: number) {
  const ontem = new Date()
  ontem.setDate(ontem.getDate() - 1)
  if (dia(instante) === new Date().toDateString()) return "Hoje"
  if (dia(instante) === ontem.toDateString()) return "Ontem"
  return new Date(instante).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
  })
}

const hora = (instante: number) =>
  new Date(instante).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })

function SemMensagens({ sozinho }: { sozinho: boolean }) {
  return (
    <Empty>
      <EmptyHeader className="max-w-md gap-3">
        <EmptyTitle className="text-3xl font-extrabold tracking-tight [font-stretch:115%]">
          Linha aberta.
        </EmptyTitle>
        <EmptyDescription className="text-base">
          {sozinho
            ? "Abra outra aba para ter com quem conversar. O que você escrever em uma aparece na outra."
            : "Tem mais alguém aqui. Escreva a primeira mensagem."}
        </EmptyDescription>
      </EmptyHeader>
      {sozinho && (
        <EmptyContent>
          <Button size="toque" onClick={abrirOutraAba}>
            <BrowsersIcon />
            Abrir outra aba
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}

type ConversaProps = {
  mensagens: Mensagem[]
  meuId: string
  sozinho: boolean
  aoApagar: (msg: Mensagem) => void
}

export function Conversa({
  mensagens,
  meuId,
  sozinho,
  aoApagar,
}: ConversaProps) {
  if (mensagens.length === 0) return <SemMensagens sozinho={sozinho} />

  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <MessageScroller>
        <MessageScrollerViewport
          aria-label="Mensagens"
          className="px-4 sm:px-6"
        >
          <MessageScrollerContent className="justify-end py-6">
            {agrupar(mensagens).map(({ mensagens: grupo, novoDia }) => {
              const primeira = grupo[0]
              const minha = primeira.autorId === meuId
              return (
                <MessageScrollerItem
                  key={primeira.id}
                  messageId={primeira.id}
                  // São no máximo 200 mensagens: medir todas mantém a rolagem exata.
                  className="grid gap-6 [content-visibility:visible]"
                >
                  {novoDia && (
                    <Marker variant="separator">
                      <MarkerContent>
                        {rotuloDia(primeira.enviadaEm)}
                      </MarkerContent>
                    </Marker>
                  )}
                  <Message align={minha ? "end" : "start"} className="gap-3">
                    <MessageAvatar className="self-start rounded-md">
                      <AvatarPessoa
                        id={primeira.autorId}
                        nome={primeira.nome}
                      />
                    </MessageAvatar>
                    <MessageContent>
                      <MessageHeader className="gap-2 px-0 text-foreground">
                        <strong className="truncate font-semibold">
                          {primeira.nome}
                        </strong>
                        <time
                          dateTime={new Date(primeira.enviadaEm).toISOString()}
                          className="font-mono text-xs text-muted-foreground"
                        >
                          {hora(primeira.enviadaEm)}
                        </time>
                      </MessageHeader>
                      <BubbleGroup className="w-full gap-1.5">
                        {grupo.map((msg) => (
                          <div
                            key={msg.id}
                            className={
                              "group/linha flex items-center gap-1 " +
                              (minha ? "flex-row-reverse" : "")
                            }
                          >
                            <Bubble
                              align={minha ? "end" : "start"}
                              variant={minha ? "default" : "secondary"}
                            >
                              <BubbleContent className="px-3.5 py-2.5 text-base whitespace-pre-wrap">
                                {msg.texto}
                              </BubbleContent>
                            </Bubble>
                            {minha && (
                              <Button
                                variant="ghost"
                                size="icon-lg"
                                aria-label={`Apagar mensagem: ${msg.texto.slice(0, 40)}`}
                                className="text-muted-foreground transition-opacity pointer-fine:opacity-0 pointer-fine:group-hover/linha:opacity-100 pointer-fine:focus-visible:opacity-100"
                                onClick={() => aoApagar(msg)}
                              >
                                <TrashIcon />
                              </Button>
                            )}
                          </div>
                        ))}
                      </BubbleGroup>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              )
            })}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton size="icon-lg" />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

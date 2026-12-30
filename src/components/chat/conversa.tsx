import { BrowserIcon } from "@hugeicons/core-free-icons"

import { AcoesMensagem, type Acoes } from "@/components/chat/acoes-mensagem"
import { abrirOutraAba } from "@/components/chat/painel"
import { Rosto } from "@/components/chat/rosto"
import { Texto } from "@/components/chat/texto"
import { Icone } from "@/components/icone"
import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
} from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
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
import { soEmojis } from "@/lib/emojis"
import type { Pessoa } from "@/lib/identidade"
import type { Mensagem } from "@/lib/mensagens"
import { cn } from "@/lib/utils"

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

function SemMensagens({ eu, outros }: { eu: Pessoa; outros: Pessoa[] }) {
  const sozinho = outros.length === 0
  return (
    <Empty>
      <EmptyHeader className="max-w-md gap-3">
        <EmptyMedia className="flex -space-x-5">
          <Rosto id={eu.id} className="size-24 ring-8 ring-background" />
          {sozinho ? (
            <span className="size-24 rounded-full border-4 border-dashed border-input bg-background" />
          ) : (
            <Rosto
              id={outros[0].id}
              className="size-24 ring-8 ring-background"
            />
          )}
        </EmptyMedia>
        <EmptyTitle className="text-4xl font-extrabold tracking-tight">
          {sozinho ? "Falta alguém aqui" : "Puxe assunto"}
        </EmptyTitle>
        <EmptyDescription className="text-lg">
          {sozinho
            ? "Abra outra aba: ela entra na conversa como outra pessoa."
            : `${outros[0].nome} já está na conversa. Escreva a primeira mensagem.`}
        </EmptyDescription>
      </EmptyHeader>
      {sozinho && (
        <EmptyContent>
          <Button className="h-12 px-6 text-base" onClick={abrirOutraAba}>
            <Icone icon={BrowserIcon} />
            Abrir outra aba
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}

type BalaoProps = Acoes & { msg: Mensagem; meuId: string }

function Balao({ msg, meuId, ...acoes }: BalaoProps) {
  const minha = msg.autorId === meuId
  const reacoes = Object.entries(msg.reacoes ?? {})
  const grande = !msg.resposta && soEmojis(msg.texto)
  return (
    <div
      className={cn(
        "group/linha flex items-center gap-1",
        minha && "flex-row-reverse",
        reacoes.length > 0 && "mb-5"
      )}
    >
      <Bubble align={minha ? "end" : "start"} variant="secondary">
        <BubbleContent
          className={cn(
            "px-4 py-2.5 text-base whitespace-pre-wrap",
            minha && "bg-(--minha)! text-(--minha-texto)!",
            grande && "bg-transparent! px-1 py-0 text-5xl/tight"
          )}
        >
          {msg.resposta && (
            <span
              className={cn(
                "mb-2 block rounded-xl px-3 py-2 text-sm",
                minha ? "bg-black/10" : "bg-foreground/8"
              )}
            >
              <strong className="block font-semibold">
                {msg.resposta.nome}
              </strong>
              <span className="line-clamp-2">{msg.resposta.texto}</span>
            </span>
          )}
          <Texto>{msg.texto}</Texto>
        </BubbleContent>
        {reacoes.length > 0 && (
          <BubbleReactions
            align={minha ? "end" : "start"}
            className="gap-0 ring-background"
          >
            {reacoes.map(([emoji, ids]) => (
              <Button
                key={emoji}
                variant="ghost"
                aria-pressed={ids.includes(meuId)}
                aria-label={`${emoji}, ${ids.length}. ${ids.includes(meuId) ? "Tirar" : "Pôr"} minha reação`}
                className="h-7 gap-1 px-2 text-sm aria-pressed:bg-(--minha) aria-pressed:text-(--minha-texto)"
                onClick={() => acoes.aoReagir(msg, emoji)}
              >
                {emoji}
                {ids.length > 1 && (
                  <span className="tabular-nums">{ids.length}</span>
                )}
              </Button>
            ))}
          </BubbleReactions>
        )}
      </Bubble>
      <AcoesMensagem msg={msg} minha={minha} {...acoes} />
    </div>
  )
}

type ConversaProps = Acoes & {
  mensagens: Mensagem[]
  eu: Pessoa
  outros: Pessoa[]
}

export function Conversa({ mensagens, eu, outros, ...acoes }: ConversaProps) {
  if (mensagens.length === 0) return <SemMensagens eu={eu} outros={outros} />

  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <MessageScroller>
        <MessageScrollerViewport
          aria-label="Mensagens"
          className="px-4 md:px-8"
        >
          <MessageScrollerContent className="mx-auto w-full max-w-4xl justify-end py-6">
            {agrupar(mensagens).map(({ mensagens: grupo, novoDia }) => {
              const primeira = grupo[0]
              const minha = primeira.autorId === eu.id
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
                    <MessageAvatar>
                      <Rosto id={primeira.autorId} className="size-10" />
                    </MessageAvatar>
                    <MessageContent>
                      <MessageHeader className="gap-2 text-foreground">
                        <strong className="truncate font-bold">
                          {primeira.nome}
                        </strong>
                        <time
                          dateTime={new Date(primeira.enviadaEm).toISOString()}
                          className="text-muted-foreground tabular-nums"
                        >
                          {hora(primeira.enviadaEm)}
                        </time>
                      </MessageHeader>
                      <BubbleGroup className="w-full gap-1.5">
                        {grupo.map((msg) => (
                          <Balao
                            key={msg.id}
                            msg={msg}
                            meuId={eu.id}
                            {...acoes}
                          />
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

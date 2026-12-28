import { useId, useState } from "react"
import { BrowsersIcon, MoonIcon, SunIcon } from "@phosphor-icons/react"

import { AvatarPessoa } from "@/components/chat/avatar-pessoa"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { nomeVisitante, type Pessoa } from "@/lib/identidade"

// noopener: a aba nova começa com o sessionStorage vazio, como outra pessoa.
export function abrirOutraAba() {
  window.open(window.location.href, "_blank", "noopener")
}

export function BotaoTema() {
  const { setTheme } = useTheme()
  return (
    <Button
      variant="tecla"
      size="icon-toque"
      aria-label="Alternar tema claro e escuro"
      onClick={() =>
        setTheme(
          document.documentElement.classList.contains("dark") ? "light" : "dark"
        )
      }
    >
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </Button>
  )
}

/** Luz ligada ao estado real: ciano com alguém na linha, apagada sem ninguém. */
export function Conexao({ outros }: { outros: Pessoa[] }) {
  const ligada = outros.length > 0
  return (
    <p className="flex items-center gap-2.5 text-sm font-medium">
      <span
        aria-hidden="true"
        className={
          "size-3 rounded-full border-2 border-[var(--moldura)] " +
          (ligada ? "bg-[#5fe3e8]" : "bg-transparent")
        }
      />
      {ligada ? `${outros.length + 1} pessoas na linha` : "Só você na linha"}
    </p>
  )
}

type PainelProps = {
  eu: Pessoa
  outros: Pessoa[]
  aoRenomear: (nome: string) => void
}

/** Nome, pessoas online e o convite para abrir outra aba. */
export function Painel({ eu, outros, aoRenomear }: PainelProps) {
  const [rascunho, setRascunho] = useState(eu.nome)
  const [nomeAtual, setNomeAtual] = useState(eu.nome)
  const campoNome = useId()

  // O nome também muda de fora, quando a guia é duplicada.
  if (nomeAtual !== eu.nome) {
    setNomeAtual(eu.nome)
    setRascunho(eu.nome)
  }

  function confirmar() {
    const nome = rascunho.trim() || nomeVisitante()
    setRascunho(nome)
    if (nome !== eu.nome) aoRenomear(nome)
  }

  return (
    <div className="flex flex-1 flex-col gap-8">
      <form
        onSubmit={(evento) => {
          evento.preventDefault()
          confirmar()
        }}
      >
        <label htmlFor={campoNome} className="mb-2 block text-sm font-medium">
          Seu nome
        </label>
        <Input
          id={campoNome}
          value={rascunho}
          maxLength={20}
          autoComplete="off"
          className="h-11 bg-card text-base font-medium"
          onChange={(evento) => setRascunho(evento.target.value)}
          onBlur={confirmar}
        />
      </form>

      <section aria-label="Pessoas online">
        <Conexao outros={outros} />
        <ul className="mt-4 grid gap-3">
          {[eu, ...outros].map((pessoa, indice) => (
            <li
              key={`${pessoa.id}-${indice}`}
              className="flex min-w-0 items-center gap-3"
            >
              <AvatarPessoa {...pessoa} />
              <span className="truncate font-medium">{pessoa.nome}</span>
              {indice === 0 && (
                <span className="text-sm text-muted-foreground">você</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-auto grid gap-4">
        <p className="text-sm/relaxed text-muted-foreground">
          Cada aba é uma pessoa. As mensagens ficam só neste navegador.
        </p>
        <Button variant="tecla" size="toque" onClick={abrirOutraAba}>
          <BrowsersIcon />
          Abrir outra aba
        </Button>
      </div>
    </div>
  )
}

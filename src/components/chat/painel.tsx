import { useId, useState } from "react"
import { BrowserIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"

import { Rosto } from "@/components/chat/rosto"
import { Icone } from "@/components/icone"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { nomeVisitante, type Pessoa } from "@/lib/identidade"

// noopener: a aba nova começa com o sessionStorage vazio, como outra pessoa.
export function abrirOutraAba() {
  window.open(window.location.href, "_blank", "noopener")
}

type PainelProps = {
  eu: Pessoa
  outros: Pessoa[]
  aoRenomear: (nome: string) => void
}

export function Painel({ eu, outros, aoRenomear }: PainelProps) {
  const [rascunho, setRascunho] = useState(eu.nome)
  const [nomeAtual, setNomeAtual] = useState(eu.nome)
  const campoNome = useId()
  const { setTheme } = useTheme()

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
    <Sidebar>
      <aside aria-label="Pessoas" className="flex min-h-0 flex-1 flex-col">
        <SidebarHeader className="gap-6 p-5">
          <div className="flex items-center gap-2.5">
            <img src="./icone.svg" alt="" className="size-9 rounded-xl" />
            <p className="text-2xl font-extrabold tracking-tight">System Msg</p>
          </div>
          <form
            className="flex items-center gap-3"
            onSubmit={(evento) => {
              evento.preventDefault()
              confirmar()
            }}
          >
            <Rosto id={eu.id} className="size-14" />
            <div className="min-w-0 flex-1">
              <label
                htmlFor={campoNome}
                className="mb-1 block text-sm font-medium"
              >
                Seu nome
              </label>
              <Input
                id={campoNome}
                value={rascunho}
                maxLength={20}
                autoComplete="off"
                className="h-10 border-transparent bg-background text-base font-semibold"
                onChange={(evento) => setRascunho(evento.target.value)}
                onBlur={confirmar}
              />
            </div>
          </form>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup className="px-5">
            <SidebarGroupLabel className="h-auto px-0 pb-3 text-sm text-sidebar-foreground">
              Na conversa: {outros.length + 1}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-3">
                {[eu, ...outros].map((pessoa, indice) => (
                  <SidebarMenuItem
                    key={`${pessoa.id}-${indice}`}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <Rosto id={pessoa.id} className="size-9" />
                    <span className="truncate text-base font-semibold">
                      {pessoa.nome}
                    </span>
                    {indice === 0 && <span className="text-sm">você</span>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="gap-3 p-5">
          <p className="text-sm">
            Cada aba é uma pessoa. As mensagens ficam só neste navegador.
          </p>
          <div className="flex gap-2">
            <Button
              className="h-11 flex-1 bg-sidebar-primary text-base text-sidebar-primary-foreground hover:bg-sidebar-primary/85"
              onClick={abrirOutraAba}
            >
              <Icone icon={BrowserIcon} />
              Abrir outra aba
            </Button>
            <Button
              variant="ghost"
              className="size-11 bg-sidebar-accent hover:bg-background"
              aria-label="Alternar tema claro e escuro"
              onClick={() =>
                setTheme(
                  document.documentElement.classList.contains("dark")
                    ? "light"
                    : "dark"
                )
              }
            >
              <Icone icon={Moon02Icon} className="dark:hidden" />
              <Icone icon={Sun03Icon} className="hidden dark:block" />
            </Button>
          </div>
        </SidebarFooter>
      </aside>
    </Sidebar>
  )
}

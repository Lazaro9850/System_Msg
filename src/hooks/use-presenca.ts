import { useCallback, useEffect, useRef, useState } from "react"

import { novaPessoa, type Pessoa } from "@/lib/identidade"

const INTERVALO = 5000
// Abas em segundo plano podem ter os timers limitados a 1 por minuto.
const VALIDADE = 90000
const TEMPO_DIGITANDO = 2500

type Aviso = Pessoa & {
  tipo: "entrou" | "ativo" | "saiu" | "digitando" | "parou" | "repetido"
  abaId: string
  para?: string
}

/**
 * Sabe quem está com o chat aberto e quem está digitando.
 *
 * As abas conversam pelo BroadcastChannel. Quem fecha a aba se despede; quem
 * some sem avisar é removido depois de um tempo.
 */
export function usePresenca(eu: Pessoa, setEu: (pessoa: Pessoa) => void) {
  const [outros, setOutros] = useState<Pessoa[]>([])
  const [digitando, setDigitando] = useState<string[]>([])
  const euRef = useRef(eu)
  const enviarRef = useRef<(tipo: Aviso["tipo"]) => void>(() => {})

  useEffect(() => {
    if (!("BroadcastChannel" in window)) return

    const abaId = crypto.randomUUID()
    const pessoas = new Map<string, Pessoa & { visto: number }>()
    const canal = new BroadcastChannel("system_msg:presenca_v2")
    // Uma entrada por aba: quem para de digitar não apaga o aviso dos outros.
    const escrevendo = new Map<string, { nome: string; relogio: number }>()

    const enviar = (tipo: Aviso["tipo"], para?: string) =>
      canal.postMessage({ ...euRef.current, tipo, abaId, para } satisfies Aviso)
    enviarRef.current = enviar

    const atualizar = () =>
      setOutros([...pessoas.values()].map(({ id, nome }) => ({ id, nome })))

    const pararDigitacao = (aba: string) => {
      clearTimeout(escrevendo.get(aba)?.relogio)
      escrevendo.delete(aba)
      setDigitando([...escrevendo.values()].map(({ nome }) => nome))
    }

    canal.onmessage = ({ data }: MessageEvent<Aviso>) => {
      switch (data.tipo) {
        case "repetido":
          // "Duplicar guia" copia o sessionStorage: esta aba vira outra pessoa.
          if (data.para === abaId) {
            euRef.current = novaPessoa()
            setEu(euRef.current)
            enviar("entrou")
          }
          return
        case "digitando":
          pararDigitacao(data.abaId)
          escrevendo.set(data.abaId, {
            nome: data.nome,
            relogio: window.setTimeout(
              () => pararDigitacao(data.abaId),
              TEMPO_DIGITANDO
            ),
          })
          setDigitando([...escrevendo.values()].map(({ nome }) => nome))
          return
        case "parou":
          pararDigitacao(data.abaId)
          return
        case "saiu":
          pessoas.delete(data.abaId)
          pararDigitacao(data.abaId)
          break
        default:
          if (data.tipo === "entrou" && data.id === euRef.current.id) {
            enviar("repetido", data.abaId)
            return
          }
          pessoas.set(data.abaId, {
            id: data.id,
            nome: data.nome,
            visto: Date.now(),
          })
          if (data.tipo === "entrou") enviar("ativo") // responde a quem chegou
      }
      atualizar()
    }

    const relogio = setInterval(() => {
      enviar("ativo")
      for (const [aba, { visto }] of pessoas) {
        if (Date.now() - visto > VALIDADE) pessoas.delete(aba)
      }
      atualizar()
    }, INTERVALO)

    const aoSair = () => enviar("saiu")
    const aoVoltar = (evento: PageTransitionEvent) => {
      if (evento.persisted) enviar("entrou") // botão "voltar" do navegador
    }
    window.addEventListener("pagehide", aoSair)
    window.addEventListener("pageshow", aoVoltar)
    enviar("entrou")

    return () => {
      enviar("saiu")
      canal.close()
      clearInterval(relogio)
      for (const { relogio } of escrevendo.values()) clearTimeout(relogio)
      window.removeEventListener("pagehide", aoSair)
      window.removeEventListener("pageshow", aoVoltar)
      enviarRef.current = () => {}
    }
  }, [setEu])

  // Avisa as outras abas quando o nome muda.
  useEffect(() => {
    if (euRef.current === eu) return
    euRef.current = eu
    enviarRef.current("ativo")
  }, [eu])

  const avisarDigitando = useCallback(
    (ativo: boolean) => enviarRef.current(ativo ? "digitando" : "parou"),
    []
  )

  return { outros, digitando, avisarDigitando }
}

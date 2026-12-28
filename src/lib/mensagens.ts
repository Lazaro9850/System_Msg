/*
 * Guarda as mensagens no localStorage.
 *
 * O resto do app só usa as funções daqui. Para trocar por um servidor,
 * basta reescrever este arquivo mantendo os mesmos nomes.
 */

export type Mensagem = {
  id: string
  autorId: string
  nome: string
  texto: string
  enviadaEm: number
  /** Trecho da mensagem que está sendo respondida. */
  resposta?: { nome: string; texto: string }
  /** Quem reagiu com cada emoji: { "👍": [ids] } */
  reacoes?: Record<string, string[]>
}

const CHAVE = "system_msg:mensagens"
const LIMITE = 200 // evita encher o localStorage

const ouvintes = new Set<() => void>()
let textoSalvo: string | null = null
let mensagens: Mensagem[] = []

function valida(msg: unknown): msg is Mensagem {
  const m = msg as Mensagem | null
  return (
    typeof m?.id === "string" &&
    typeof m.autorId === "string" &&
    typeof m.nome === "string" &&
    typeof m.texto === "string" &&
    Number.isFinite(m.enviadaEm)
  )
}

/** Descarta reações e respostas malformadas sem perder a mensagem. */
function limparExtras(msg: Mensagem): Mensagem {
  const { resposta, reacoes, ...base } = msg
  const limpa: Mensagem = base
  if (
    typeof resposta?.nome === "string" &&
    typeof resposta.texto === "string"
  ) {
    limpa.resposta = { nome: resposta.nome, texto: resposta.texto }
  }
  if (reacoes && typeof reacoes === "object") {
    limpa.reacoes = Object.fromEntries(
      Object.entries(reacoes).filter(
        ([, ids]) =>
          Array.isArray(ids) &&
          ids.length > 0 &&
          ids.every((id) => typeof id === "string")
      )
    )
  }
  return limpa
}

/** Devolve sempre a mesma lista enquanto nada mudar, como o React espera. */
export function listar(): Mensagem[] {
  let texto: string | null
  try {
    texto = localStorage.getItem(CHAVE)
  } catch {
    return mensagens // armazenamento bloqueado
  }
  if (texto !== textoSalvo) {
    textoSalvo = texto
    try {
      const dados: unknown = JSON.parse(texto ?? "[]")
      mensagens = Array.isArray(dados)
        ? dados.filter(valida).map(limparExtras)
        : []
    } catch {
      mensagens = [] // dados corrompidos
    }
  }
  return mensagens
}

/** Lança erro se o navegador bloquear o armazenamento; quem chama avisa a pessoa. */
function salvar(novas: Mensagem[]) {
  localStorage.setItem(CHAVE, JSON.stringify(novas.slice(-LIMITE)))
  ouvintes.forEach((avisar) => avisar())
}

export function adicionar(
  dados: Omit<Mensagem, "id" | "enviadaEm" | "reacoes">
) {
  salvar([
    ...listar(),
    { ...dados, id: crypto.randomUUID(), enviadaEm: Date.now() },
  ])
}

/** Põe a reação da pessoa na mensagem, ou tira se ela já tinha reagido. */
export function reagir(id: string, emoji: string, autorId: string) {
  salvar(
    listar().map((msg) => {
      if (msg.id !== id) return msg
      const ids = msg.reacoes?.[emoji] ?? []
      const novos = ids.includes(autorId)
        ? ids.filter((outro) => outro !== autorId)
        : [...ids, autorId]
      const reacoes = { ...msg.reacoes, [emoji]: novos }
      if (novos.length === 0) delete reacoes[emoji]
      return { ...msg, reacoes }
    })
  )
}

export function remover(id: string) {
  salvar(listar().filter((msg) => msg.id !== id))
}

/** Desfaz uma exclusão: devolve as mensagens ao lugar certo na conversa. */
export function restaurar(removidas: Mensagem[]) {
  const atuais = listar()
  const ids = new Set(atuais.map((msg) => msg.id))
  salvar(
    [...atuais, ...removidas.filter((msg) => !ids.has(msg.id))].sort(
      (a, b) => a.enviadaEm - b.enviadaEm
    )
  )
}

export function limpar() {
  salvar([])
}

/** O evento "storage" só dispara nas OUTRAS abas; esta é avisada por salvar(). */
export function assinar(avisar: () => void) {
  const aoMudar = (evento: StorageEvent) => {
    if (evento.key === CHAVE || evento.key === null) avisar()
  }
  ouvintes.add(avisar)
  window.addEventListener("storage", aoMudar)
  return () => {
    ouvintes.delete(avisar)
    window.removeEventListener("storage", aoMudar)
  }
}

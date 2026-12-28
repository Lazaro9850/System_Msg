/*
 * Quem é a pessoa desta aba.
 *
 * O sessionStorage é separado por aba: cada aba é uma pessoa diferente e
 * continua sendo a mesma depois de recarregar.
 */

export type Pessoa = { id: string; nome: string }

const CHAVE_AUTOR = "system_msg:autor"
const CHAVE_NOME = "system_msg:nome"

export const nomeVisitante = () =>
  `Visitante ${Math.floor(100 + Math.random() * 900)}`

export function novaPessoa(): Pessoa {
  return { id: crypto.randomUUID(), nome: nomeVisitante() }
}

export function carregarPessoa(): Pessoa {
  const nova = novaPessoa()
  try {
    return {
      id: sessionStorage.getItem(CHAVE_AUTOR) || nova.id,
      nome: sessionStorage.getItem(CHAVE_NOME) || nova.nome,
    }
  } catch {
    return nova
  }
}

export function salvarPessoa({ id, nome }: Pessoa) {
  try {
    sessionStorage.setItem(CHAVE_AUTOR, id)
    sessionStorage.setItem(CHAVE_NOME, nome)
  } catch {
    // segue sem lembrar
  }
}

/** Número fixo de cada pessoa, calculado a partir do id: define o rosto dela. */
export function semente(id: string) {
  let soma = 7
  for (const letra of id) soma = (soma * 31 + letra.charCodeAt(0)) >>> 0
  return soma
}

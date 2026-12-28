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

/** Cor fixa de cada pessoa, calculada a partir do id. */
export function matiz(id: string) {
  let soma = 0
  for (const letra of id) soma = (soma * 31 + letra.charCodeAt(0)) % 360
  return soma
}

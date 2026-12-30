const LINK = /https?:\/\/[^\s<>"]+/g
// Pontuação colada no fim é da frase, não do endereço.
const PONTUACAO = /[.,;:!?)\]]+$/

/** Texto da mensagem com os endereços da web clicáveis. */
export function Texto({ children }: { children: string }) {
  const partes: React.ReactNode[] = []
  let fim = 0
  for (const achado of children.matchAll(LINK)) {
    const endereco = achado[0].replace(PONTUACAO, "")
    partes.push(
      children.slice(fim, achado.index),
      <a
        key={achado.index}
        href={endereco}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all underline underline-offset-3 hover:decoration-2"
      >
        {endereco}
      </a>
    )
    fim = achado.index + endereco.length
  }
  return (
    <>
      {partes}
      {children.slice(fim)}
    </>
  )
}

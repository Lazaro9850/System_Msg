export const REACOES = [
  { emoji: "👍", nome: "curtir" },
  { emoji: "❤️", nome: "amar" },
  { emoji: "😂", nome: "rir" },
  { emoji: "😮", nome: "surpresa" },
  { emoji: "🎉", nome: "comemorar" },
]

export const EMOJIS = [
  "😀",
  "😂",
  "😅",
  "😊",
  "😍",
  "😎",
  "🤔",
  "😴",
  "😭",
  "😡",
  "🥳",
  "🤯",
  "👍",
  "👎",
  "👏",
  "🙏",
  "💪",
  "👋",
  "👀",
  "🔥",
  "❤️",
  "✨",
  "🎉",
  "🚀",
  "☕",
  "🍕",
  "🎮",
  "🎧",
  "💻",
  "🐛",
  "✅",
  "❌",
]

const EMOJI = /^\p{Extended_Pictographic}(?:\p{Emoji_Modifier}|\u{FE0F})*$/u

/** Mensagens com até três emojis e mais nada aparecem grandes e sem balão. */
export function soEmojis(texto: string) {
  const letras = [...new Intl.Segmenter("pt-BR").segment(texto)]
    .map(({ segment }) => segment)
    .filter((letra) => letra.trim())
  return (
    letras.length > 0 &&
    letras.length <= 3 &&
    letras.every((letra) => letra.split("\u200D").every((l) => EMOJI.test(l)))
  )
}

// Conversa de verdade entre abas do navegador. Usa o Chrome ou o Edge instalado.
import assert from "node:assert/strict"
import { after, afterEach, before, beforeEach, test } from "node:test"
import { chromium } from "playwright-core"
import { preview } from "vite"

const ENDERECO = "http://localhost:4197/"
let servidor
let navegador
let contexto

before(async () => {
  servidor = await preview({ preview: { port: 4197, strictPort: true } })
  const executablePath = process.env.NAVEGADOR
  navegador = executablePath
    ? await chromium.launch({ executablePath })
    : await chromium
        .launch({ channel: "chrome" })
        .catch(() => chromium.launch({ channel: "msedge" }))
})
after(async () => {
  await navegador?.close()
  await servidor?.close()
})

// Cada teste começa com um navegador limpo; as abas dele dividem a conversa.
beforeEach(async () => {
  contexto = await navegador.newContext({
    viewport: { width: 1200, height: 750 },
  })
})
afterEach(() => contexto.close())

async function entrar(nome) {
  const aba = await contexto.newPage()
  aba.setDefaultTimeout(5000)
  await aba.goto(ENDERECO)
  await aba.getByLabel("Seu nome").fill(nome)
  await aba.getByLabel("Seu nome").press("Enter")
  return aba
}

const campo = (aba) => aba.getByRole("textbox", { name: "Mensagem" })
const conversa = (aba) => aba.getByRole("region", { name: "Conversa" })
const aviso = (aba) => aba.locator("header [role=status]")

async function escrever(aba, texto) {
  await campo(aba).fill(texto)
  await campo(aba).press("Enter")
}

async function escolher(aba, texto, opcao) {
  // Abas escondidas têm as animações congeladas, e o menu nunca terminaria de abrir.
  await aba.bringToFront()
  await aba.getByRole("button", { name: `Mais opções para: ${texto}` }).click()
  await aba.getByRole("menuitem", { name: opcao }).click()
}

test("a mensagem aparece na outra aba e continua depois de recarregar", async () => {
  const ana = await entrar("Ana")
  const beto = await entrar("Beto")
  await escrever(ana, "Oi, Beto!")
  await conversa(beto).getByText("Oi, Beto!").waitFor()
  await beto.reload()
  await conversa(beto).getByText("Oi, Beto!").waitFor()
  assert.equal(await beto.getByLabel("Seu nome").inputValue(), "Beto")
})

test("mostra quem está na conversa e tira quem fecha a aba", async () => {
  const ana = await entrar("Ana")
  const beto = await entrar("Beto")
  await ana.getByText("Você e Beto").waitFor()
  await beto.close({ runBeforeUnload: true })
  await ana.getByText("Só você").waitFor()
})

test("quem para de digitar não apaga o aviso de quem continua", async () => {
  const ana = await entrar("Ana")
  const beto = await entrar("Beto")
  const caio = await entrar("Caio")
  await campo(beto).fill("Estou escrevendo")
  await campo(caio).fill("Eu também")
  await ana.waitForFunction(() =>
    document
      .querySelector("header [role=status]")
      .textContent.startsWith("Beto e Caio estão")
  )
  await campo(caio).fill("")
  await ana.waitForTimeout(300)
  assert.equal(await aviso(ana).textContent(), "Beto está digitando...")
})

test("só dá para apagar a própria mensagem, e dá para desfazer", async () => {
  const ana = await entrar("Ana")
  const beto = await entrar("Beto")
  await escrever(ana, "Mensagem da Ana")
  await conversa(beto).getByText("Mensagem da Ana").waitFor()

  await beto.bringToFront()
  await beto
    .getByRole("button", { name: "Mais opções para: Mensagem da Ana" })
    .click()
  await beto.getByRole("menuitem", { name: "Responder" }).waitFor()
  assert.equal(await beto.getByRole("menuitem", { name: "Apagar" }).count(), 0)

  await escolher(ana, "Mensagem da Ana", "Apagar")
  await conversa(beto)
    .getByText("Mensagem da Ana")
    .waitFor({ state: "detached" })
  await ana.getByRole("button", { name: "Desfazer" }).click()
  await conversa(beto).getByText("Mensagem da Ana").waitFor()
})

test("a reação aparece na outra aba e sai com um segundo clique", async () => {
  const ana = await entrar("Ana")
  const beto = await entrar("Beto")
  await escrever(ana, "Passei na prova")
  await beto.bringToFront()
  await beto.getByRole("button", { name: "Reagir a: Passei na prova" }).click()
  await beto
    .getByRole("button", { name: /^Reagir com/ })
    .first()
    .click()
  const reacao = (aba) =>
    aba.locator("[aria-pressed][aria-label*='minha reação']")
  await reacao(ana).waitFor()
  await reacao(beto).click()
  await reacao(ana).waitFor({ state: "detached" })
})

test("responder leva o trecho da mensagem junto", async () => {
  const ana = await entrar("Ana")
  const beto = await entrar("Beto")
  await escrever(ana, "Vamos almoçar?")
  await escolher(beto, "Vamos almoçar?", "Responder")
  await escrever(beto, "Vamos!")
  await conversa(ana)
    .getByText(/Vamos!$/)
    .waitFor()
  assert.equal(await conversa(ana).getByText("Vamos almoçar?").count(), 2)
})

test("endereço vira link seguro, e código na mensagem continua sendo texto", async () => {
  const ana = await entrar("Ana")
  await escrever(
    ana,
    "Veja https://example.com/a?b=1. <img src=x onerror=alert(1)>"
  )
  const link = conversa(ana).getByRole("link")
  assert.equal(await link.getAttribute("href"), "https://example.com/a?b=1")
  assert.match(await link.getAttribute("rel"), /noopener/)
  assert.equal(await conversa(ana).locator("img").count(), 0)
  await escrever(ana, "javascript:alert(1)")
  await conversa(ana).getByText("javascript:alert(1)").waitFor()
  assert.equal(await conversa(ana).getByRole("link").count(), 1)
})

test("mensagem só de emojis aparece grande; com texto, não", async () => {
  const ana = await entrar("Ana")
  const tamanho = (texto) =>
    conversa(ana)
      .getByText(texto, { exact: true })
      .evaluate((e) => parseFloat(getComputedStyle(e).fontSize))
  await escrever(ana, "🎉👍🏽")
  await escrever(ana, "👍 ok")
  await escrever(ana, "123")
  assert.ok((await tamanho("🎉👍🏽")) > 40)
  assert.equal(await tamanho("👍 ok"), 16)
  assert.equal(await tamanho("123"), 16)
})

test("nomes compridos não alargam a página no celular", async () => {
  const ana = await entrar("Ana")
  const beto = await entrar("Nome bem comprido 01")
  const caio = await entrar("Nome bem comprido 02")
  await ana.setViewportSize({ width: 360, height: 700 })
  await campo(beto).fill("oi")
  await campo(caio).fill("oi")
  await ana.waitForFunction(() =>
    document.querySelector("header [role=status]").textContent.includes("estão")
  )
  assert.equal(
    await ana.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    ),
    0
  )
})

test("dados estragados no navegador não derrubam o chat", async () => {
  const ana = await entrar("Ana")
  for (const estrago of ["{", "null", '[1,{"id":"x"}]']) {
    await ana.evaluate(
      (texto) => localStorage.setItem("system_msg:mensagens", texto),
      estrago
    )
    await ana.reload()
    await campo(ana).waitFor()
  }
  await escrever(ana, "Tudo certo")
  await conversa(ana).getByText("Tudo certo").waitFor()
})

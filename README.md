# System Msg

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-0B1120?logo=tailwindcss&logoColor=38BDF8)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)

Chat em tempo real entre abas do navegador, sem servidor.

**[Testar agora](https://lazaro9850.github.io/System_Msg/)**: abra o link, clique em **Abrir outra aba** e converse entre
as duas.

![Tela do chat com mensagens de duas pessoas](docs/captura.png)

## Funcionalidades

- Mensagens aparecem na hora nas outras abas, sem recarregar
- Lista de quem está online e aviso de "digitando"
- Cada aba é uma pessoa, com nome próprio e um rosto gerado para ela
- Reações com emoji, sincronizadas entre as abas
- Responder citando a mensagem, copiar e apagar pelo menu de cada balão
- Seletor de emojis no campo de texto, e mensagens só de emojis aparecem grandes
- Endereços da web viram links
- Conversa salva no navegador, mesmo depois de fechar a página
- Cada pessoa só apaga as próprias mensagens, e dá para desfazer
- Limpar a conversa pede confirmação
- Mensagens não lidas aparecem no título da aba
- Tema claro e escuro, celular e uso completo pelo teclado

## Como funciona

| Arquivo | Responsabilidade | Recurso do navegador |
|---|---|---|
| [`src/lib/mensagens.ts`](src/lib/mensagens.ts) | salvar, listar, reagir, apagar e restaurar mensagens | `localStorage` e evento `storage` |
| [`src/hooks/use-presenca.ts`](src/hooks/use-presenca.ts) | saber quem está online e quem está digitando | `BroadcastChannel` |
| [`src/lib/identidade.ts`](src/lib/identidade.ts) | nome e rosto de cada aba | `sessionStorage` |
| [`src/components/chat/`](src/components/chat) | partes da tela | |

Quando uma aba grava uma mensagem no `localStorage`, o navegador dispara o evento `storage` nas demais, que atualizam a
lista. Os componentes de `src/components/ui` vêm do [shadcn/ui](https://ui.shadcn.com) (licença MIT), com cores e medidas
adaptadas.

## Como executar

Precisa do [Node.js](https://nodejs.org) 22.12 ou mais novo.

```bash
git clone https://github.com/Lazaro9850/System_Msg.git
cd System_Msg
npm install
npm run dev
```

Os testes abrem várias abas no Chrome ou no Edge instalado e conversam de verdade entre elas:

```bash
npm run build
npm test
```

`npm run build` gera a versão final na pasta `dist`. A cada push na `main`, o
[workflow de publicação](.github/workflows/deploy.yml) compila, testa e envia o site para o GitHub Pages.

## Histórico

O projeto nasceu como exercício escolar e usava um servidor PHP do professor. Quando esse servidor saiu do ar, o chat
parou. Reescrevi para funcionar só no navegador e corrigi um problema da versão original, em que qualquer visitante podia
apagar as mensagens de todos.

## Limitações

As mensagens ficam apenas no seu navegador: pessoas em computadores diferentes não conversam entre si. Para isso seria
preciso um servidor, e o acesso aos dados está isolado em `mensagens.ts` para facilitar essa troca.

## Autor

**Lázaro Gabriel** · [GitHub](https://github.com/Lazaro9850) · [LinkedIn](https://www.linkedin.com/in/l%C3%A1zaro-cardoso-8513a1369/)

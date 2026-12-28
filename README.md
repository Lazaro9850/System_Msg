# System Msg

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

Chat em tempo real entre abas do navegador, sem servidor e sem bibliotecas.

**[Testar agora](https://lazaro9850.github.io/System_Msg/)**: abra o link, clique em **Abrir outra aba** e converse entre
as duas.

![Tela do chat com mensagens de dois usuários](docs/captura.png)

## Funcionalidades

- Mensagens aparecem na hora nas outras abas, sem recarregar
- Lista de quem está online e aviso de "digitando"
- Cada aba é uma pessoa, com nome e cor próprios
- Mensagens seguidas da mesma pessoa aparecem agrupadas
- Mensagens salvas no navegador, mesmo depois de fechar a página
- Cada usuário só apaga a própria última mensagem; limpar tudo pede confirmação
- Adaptado para celular e navegação por teclado

## Como funciona

| Arquivo | Responsabilidade | Recurso do navegador |
|---|---|---|
| [`js/armazenamento.js`](js/armazenamento.js) | salvar, listar e apagar mensagens | `localStorage` e evento `storage` |
| [`js/presenca.js`](js/presenca.js) | saber quem está online e quem está digitando | `BroadcastChannel` |
| [`js/app.js`](js/app.js) | ligar a tela às outras partes | DOM |

Quando uma aba grava uma mensagem no `localStorage`, o navegador dispara o evento `storage` nas demais, que atualizam a
lista. As mensagens entram na página com `textContent`, então um HTML digitado por alguém aparece como texto e não é
executado.

## Como executar

Não há nada para instalar. Baixe o projeto e abra o `index.html` no navegador:

```bash
git clone https://github.com/Lazaro9850/System_Msg.git
```

## Histórico

O projeto nasceu como exercício escolar e usava um servidor PHP do professor. Quando esse servidor saiu do ar, o chat
parou. Nesta versão, reescrevi o armazenamento para funcionar só no navegador e aproveitei para corrigir um problema da
original, em que qualquer visitante podia apagar as mensagens de todos.

## Limitações

As mensagens ficam apenas no seu navegador: pessoas em computadores diferentes não conversam entre si. Para isso seria
preciso um servidor, e o acesso aos dados está isolado em `armazenamento.js` para facilitar essa troca.

## Autor

**Lázaro Gabriel** · [GitHub](https://github.com/Lazaro9850) · [LinkedIn](https://www.linkedin.com/in/l%C3%A1zaro-cardoso-8513a1369/)

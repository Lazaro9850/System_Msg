/* Liga a tela às mensagens (armazenamento.js) e aos usuários online (presenca.js). */
(() => {
    const CHAVE_NOME = "system_msg:nome";
    const CHAVE_AUTOR = "system_msg:autor";

    const formulario = document.getElementById("formulario");
    const inputUser = document.getElementById("input_user");
    const inputMensagem = document.getElementById("input_mensagem");
    const contador = document.getElementById("contador_caracteres");
    const lista = document.getElementById("lista_mensagens");
    const listaVazia = document.getElementById("lista_vazia");
    const online = document.getElementById("usuarios_online");
    const aviso = document.getElementById("aviso");

    const novoId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

    // sessionStorage é separado por aba: cada aba é um usuário diferente,
    // e continua sendo o mesmo depois de recarregar.
    function lerSessao(chave) {
        try { return sessionStorage.getItem(chave) || ""; } catch { return ""; }
    }
    function gravarSessao(chave, valor) {
        try { sessionStorage.setItem(chave, valor); } catch { /* segue sem lembrar */ }
    }

    const autorId = lerSessao(CHAVE_AUTOR) || novoId();
    gravarSessao(CHAVE_AUTOR, autorId);

    function criarItem(msg) {
        const item = document.createElement("li");
        item.classList.toggle("minha", msg.autorId === autorId);

        const nome = document.createElement("strong");
        nome.textContent = msg.nome;

        const texto = document.createElement("p");
        texto.textContent = msg.texto; // textContent impede injeção de HTML

        const data = new Date(msg.enviadaEm);
        const hora = document.createElement("time");
        hora.dateTime = data.toISOString();
        hora.textContent = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

        item.append(nome, texto, hora);
        return item;
    }

    function atualizarTela() {
        const mensagens = Armazenamento.listar();
        lista.replaceChildren(...mensagens.map(criarItem));
        listaVazia.hidden = mensagens.length > 0;
        lista.scrollTop = lista.scrollHeight;
    }

    function atualizarContador() {
        contador.textContent = `${inputMensagem.value.length}/${inputMensagem.maxLength}`;
    }

    // Executa uma ação que grava dados e avisa se o navegador bloquear.
    function tentar(acao) {
        aviso.textContent = "";
        try {
            acao();
        } catch (erro) {
            console.error(erro);
            aviso.textContent = "Não foi possível salvar. Verifique se o navegador permite armazenamento local.";
        }
        atualizarTela();
    }

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const nome = inputUser.value.trim();
        const texto = inputMensagem.value.trim();
        if (!nome || !texto) {
            aviso.textContent = "Preencha seu nome e a mensagem.";
            return;
        }

        tentar(() => {
            Armazenamento.adicionar({ autorId, nome, texto });
            gravarSessao(CHAVE_NOME, nome);
            inputMensagem.value = "";
            atualizarContador();
        });
        inputMensagem.focus();
    });

    document.getElementById("botao_apagar").addEventListener("click", () => {
        tentar(() => {
            if (!Armazenamento.removerUltimaDe(autorId)) {
                aviso.textContent = "Você ainda não enviou mensagens nesta aba.";
            }
        });
    });

    document.getElementById("botao_limpar").addEventListener("click", () => {
        if (window.confirm("Apagar todas as mensagens deste navegador?")) {
            tentar(Armazenamento.limpar);
        }
    });

    inputMensagem.addEventListener("input", atualizarContador);
    Armazenamento.aoMudar(atualizarTela);
    Presenca.iniciar(novoId(), (total) => {
        online.textContent = total === 1 ? "1 aba online" : `${total} abas online`;
    });

    inputUser.value = lerSessao(CHAVE_NOME);
    atualizarContador();
    atualizarTela();
})();

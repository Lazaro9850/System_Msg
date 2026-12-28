/* Liga a tela às mensagens (armazenamento.js) e às pessoas online (presenca.js). */
(() => {
    const CHAVE_NOME = "system_msg:nome";
    const CHAVE_AUTOR = "system_msg:autor";
    const JUNTAR_ATE = 5 * 60 * 1000; // mensagens seguidas em até 5 min ficam no mesmo grupo

    const $ = (id) => document.getElementById(id);
    const inputUser = $("input_user");
    const inputMensagem = $("input_mensagem");
    const lista = $("lista_mensagens");
    const rolagem = $("rolagem");
    const aviso = $("aviso");
    const digitando = $("digitando");

    /* ---------- Identidade desta aba ---------- */

    // sessionStorage é separado por aba: cada aba é uma pessoa diferente,
    // e continua sendo a mesma depois de recarregar.
    function lerSessao(chave) {
        try { return sessionStorage.getItem(chave) || ""; } catch { return ""; }
    }
    function gravarSessao(chave, valor) {
        try { sessionStorage.setItem(chave, valor); } catch { /* segue sem lembrar */ }
    }

    const novoId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
    const nomeVisitante = () => `Visitante ${Math.floor(100 + Math.random() * 900)}`;

    const eu = {
        id: lerSessao(CHAVE_AUTOR) || novoId(),
        nome: lerSessao(CHAVE_NOME) || nomeVisitante(),
    };

    function salvarIdentidade() {
        gravarSessao(CHAVE_AUTOR, eu.id);
        gravarSessao(CHAVE_NOME, eu.nome);
        inputUser.value = eu.nome;
    }

    /* ---------- Desenho da tela ---------- */

    function elemento(tag, classe, texto) {
        const el = document.createElement(tag);
        if (classe) el.className = classe;
        if (texto) el.textContent = texto; // textContent impede injeção de HTML
        return el;
    }

    // Cada pessoa tem sempre a mesma cor, calculada a partir do id.
    function avatar(id, nome) {
        let soma = 0;
        for (const letra of id) soma = (soma * 31 + letra.charCodeAt(0)) % 360;
        const el = elemento("span", "avatar", nome.trim().charAt(0).toUpperCase());
        el.style.setProperty("--matiz", soma);
        el.setAttribute("aria-hidden", "true");
        return el;
    }

    function horario(enviadaEm) {
        const data = new Date(enviadaEm);
        const hoje = data.toDateString() === new Date().toDateString();
        const hora = elemento("time", "", data.toLocaleString("pt-BR", {
            ...(hoje ? {} : { day: "2-digit", month: "2-digit" }),
            hour: "2-digit",
            minute: "2-digit",
        }));
        hora.dateTime = data.toISOString();
        return hora;
    }

    function irParaOFim() {
        rolagem.scrollTop = rolagem.scrollHeight;
    }

    function atualizarMensagens() {
        const mensagens = Armazenamento.listar();
        let anterior = null;

        lista.replaceChildren(...mensagens.map((msg) => {
            const continua = anterior
                && anterior.autorId === msg.autorId
                && anterior.nome === msg.nome
                && msg.enviadaEm - anterior.enviadaEm < JUNTAR_ATE;
            anterior = msg;

            const item = elemento("li", "mensagem");
            item.classList.toggle("minha", msg.autorId === eu.id);
            item.classList.toggle("continua", Boolean(continua));

            if (!continua) {
                const autor = elemento("div", "autor");
                autor.append(avatar(msg.autorId, msg.nome), elemento("strong", "", msg.nome), horario(msg.enviadaEm));
                item.append(autor);
            }
            item.append(elemento("p", "balao", msg.texto));
            return item;
        }));

        $("lista_vazia").hidden = mensagens.length > 0;
        irParaOFim();
    }

    function atualizarOnline(outros) {
        const itens = [{ ...eu, voce: true }, ...outros].map((pessoa) => {
            const item = elemento("li");
            item.append(avatar(pessoa.id, pessoa.nome), elemento("span", "nome", pessoa.nome));
            if (pessoa.voce) item.append(elemento("span", "voce", "você"));
            return item;
        });
        $("lista_online").replaceChildren(...itens);
    }

    function atualizarContador() {
        $("contador_caracteres").textContent = `${inputMensagem.value.length}/${inputMensagem.maxLength}`;
    }

    let ultimoAviso = 0; // evita avisar "digitando" a cada tecla
    let tempoDigitando;
    function mostrarDigitando(nome) {
        digitando.textContent = nome ? `${nome} está digitando...` : "";
        clearTimeout(tempoDigitando);
        if (nome) tempoDigitando = setTimeout(() => mostrarDigitando(""), 2500);
    }

    /* ---------- Ações ---------- */

    // Executa uma ação que grava dados e avisa se o navegador bloquear.
    function tentar(acao) {
        aviso.textContent = "";
        try {
            acao();
        } catch (erro) {
            console.error(erro);
            aviso.textContent = "Não foi possível salvar. Verifique se o navegador permite armazenamento local.";
        }
        atualizarMensagens();
    }

    $("formulario").addEventListener("submit", (evento) => {
        evento.preventDefault();
        const texto = inputMensagem.value.trim();
        if (texto) {
            tentar(() => {
                Armazenamento.adicionar({ autorId: eu.id, nome: eu.nome, texto });
                inputMensagem.value = "";
                ultimoAviso = 0;
                atualizarContador();
            });
        }
        inputMensagem.focus();
    });

    $("botao_apagar").addEventListener("click", () => {
        tentar(() => {
            if (!Armazenamento.removerUltimaDe(eu.id)) {
                aviso.textContent = "Você ainda não enviou mensagens nesta aba.";
            }
        });
    });

    $("botao_limpar").addEventListener("click", () => {
        if (window.confirm("Apagar todas as mensagens deste navegador?")) {
            tentar(Armazenamento.limpar);
        }
    });

    // noopener: a aba nova começa com o sessionStorage vazio, como outra pessoa.
    $("botao_nova_aba").addEventListener("click", () => {
        window.open(window.location.href, "_blank", "noopener");
    });

    /* ---------- Início ---------- */

    salvarIdentidade();

    let outrosOnline = [];
    const presenca = Presenca.iniciar(eu, {
        aoMudar(outros) {
            outrosOnline = outros;
            atualizarOnline(outros);
        },
        aoDigitar: mostrarDigitando,
        aoRepetir() {
            eu.id = novoId();
            eu.nome = nomeVisitante();
            salvarIdentidade();
            atualizarOnline(outrosOnline);
            atualizarMensagens();
        },
    });

    inputUser.addEventListener("change", () => {
        eu.nome = inputUser.value.trim() || nomeVisitante();
        salvarIdentidade();
        atualizarOnline(outrosOnline);
        presenca.avisarMudanca();
    });

    inputMensagem.addEventListener("input", () => {
        atualizarContador();
        if (inputMensagem.value && Date.now() - ultimoAviso > 1000) {
            ultimoAviso = Date.now();
            presenca.avisarDigitando();
        }
    });

    Armazenamento.aoMudar(() => {
        mostrarDigitando("");
        atualizarMensagens();
    });

    // O teclado do celular muda a altura da tela.
    window.addEventListener("resize", irParaOFim);

    atualizarContador();
    atualizarMensagens();
})();

/*
 * Guarda as mensagens no localStorage do navegador.
 *
 * O resto do app só conversa com as funções daqui. Para voltar a usar um
 * servidor, basta reescrever este arquivo mantendo os mesmos nomes.
 */
const Armazenamento = (() => {
    const CHAVE = "system_msg:mensagens";
    const LIMITE = 200; // evita encher o localStorage

    function mensagemValida(msg) {
        return Boolean(msg)
            && typeof msg.id === "string"
            && typeof msg.autorId === "string"
            && typeof msg.nome === "string"
            && typeof msg.texto === "string"
            && Number.isFinite(msg.enviadaEm);
    }

    function listar() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE));
            return Array.isArray(dados) ? dados.filter(mensagemValida) : [];
        } catch {
            return []; // dados corrompidos ou armazenamento bloqueado
        }
    }

    // Pode lançar erro se o navegador bloquear o armazenamento; quem chama avisa o usuário.
    function salvar(mensagens) {
        localStorage.setItem(CHAVE, JSON.stringify(mensagens.slice(-LIMITE)));
    }

    function adicionar({ autorId, nome, texto }) {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        salvar([...listar(), { id, autorId, nome, texto, enviadaEm: Date.now() }]);
    }

    // Apaga só a última mensagem de quem pediu. Devolve false se não havia nenhuma.
    function removerUltimaDe(autorId) {
        const mensagens = listar();
        const indice = mensagens.map((msg) => msg.autorId).lastIndexOf(autorId);
        if (indice === -1) return false;
        mensagens.splice(indice, 1);
        salvar(mensagens);
        return true;
    }

    function limpar() {
        localStorage.removeItem(CHAVE);
    }

    // O evento "storage" dispara nas OUTRAS abas quando uma delas grava algo.
    function aoMudar(funcao) {
        window.addEventListener("storage", (evento) => {
            if (evento.key === CHAVE || evento.key === null) funcao();
        });
    }

    return { listar, adicionar, removerUltimaDe, limpar, aoMudar };
})();

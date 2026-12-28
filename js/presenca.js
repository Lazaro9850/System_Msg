/*
 * Sabe quem está com o chat aberto e quem está digitando.
 *
 * As abas conversam pelo BroadcastChannel. Quem fecha a aba se despede; quem
 * some sem avisar é removido depois de um tempo.
 *
 * eu: { id, nome } da pessoa desta aba. O objeto é lido a cada envio, então
 * basta alterar eu.nome e chamar avisarMudanca().
 */
const Presenca = (() => {
    const INTERVALO = 5000;
    // Abas em segundo plano podem ter os timers limitados a 1 por minuto.
    const VALIDADE = 90000;

    function iniciar(eu, { aoMudar, aoDigitar, aoRepetir }) {
        const pessoas = new Map();
        const abaId = Math.random().toString(36).slice(2);
        const avisarTela = () => aoMudar([...pessoas.values()].map(({ id, nome }) => ({ id, nome })));

        if (!("BroadcastChannel" in window)) {
            avisarTela();
            return { avisarMudanca() {}, avisarDigitando() {} };
        }

        const canal = new BroadcastChannel("system_msg:presenca");
        const enviar = (tipo, extra) => canal.postMessage({ tipo, abaId, id: eu.id, nome: eu.nome, ...extra });

        canal.onmessage = ({ data }) => {
            if (data.tipo === "repetido") {
                // "Duplicar guia" copia o sessionStorage: esta aba precisa de outra identidade.
                if (data.para === abaId) {
                    aoRepetir();
                    enviar("entrou");
                }
                return;
            }
            if (data.tipo === "digitando") {
                aoDigitar(data.nome);
                return;
            }
            if (data.tipo === "entrou" && data.id === eu.id) {
                enviar("repetido", { para: data.abaId });
                return;
            }

            if (data.tipo === "saiu") {
                pessoas.delete(data.abaId);
            } else {
                pessoas.set(data.abaId, { id: data.id, nome: data.nome, visto: Date.now() });
                if (data.tipo === "entrou") enviar("ativo"); // responde a quem chegou
            }
            avisarTela();
        };

        setInterval(() => {
            enviar("ativo");
            for (const [aba, { visto }] of pessoas) {
                if (Date.now() - visto > VALIDADE) pessoas.delete(aba);
            }
            avisarTela();
        }, INTERVALO);

        window.addEventListener("pagehide", () => enviar("saiu"));
        window.addEventListener("pageshow", (evento) => {
            if (evento.persisted) enviar("entrou"); // voltou pelo botão "voltar"
        });

        enviar("entrou");
        avisarTela();

        return {
            avisarMudanca: () => enviar("ativo"),
            avisarDigitando: () => enviar("digitando"),
        };
    }

    return { iniciar };
})();

/*
 * Conta quantas abas estão com o chat aberto.
 *
 * Cada aba avisa que está viva pelo BroadcastChannel. Quem fecha a aba se
 * despede; quem some sem avisar é removido depois de um tempo.
 */
const Presenca = (() => {
    const INTERVALO = 5000;
    // Abas em segundo plano podem ter os timers limitados a 1 por minuto.
    const VALIDADE = 90000;

    function iniciar(abaId, aoMudar) {
        const vistos = new Map();
        const avisar = () => aoMudar(vistos.size + 1); // +1: esta aba

        if (!("BroadcastChannel" in window)) {
            avisar();
            return;
        }

        const canal = new BroadcastChannel("system_msg:presenca");
        const enviar = (tipo) => canal.postMessage({ tipo, abaId });

        canal.onmessage = ({ data }) => {
            if (data.tipo === "saiu") {
                vistos.delete(data.abaId);
            } else {
                vistos.set(data.abaId, Date.now());
                if (data.tipo === "entrou") enviar("ativo"); // responde a quem chegou
            }
            avisar();
        };

        setInterval(() => {
            enviar("ativo");
            for (const [id, visto] of vistos) {
                if (Date.now() - visto > VALIDADE) vistos.delete(id);
            }
            avisar();
        }, INTERVALO);

        window.addEventListener("pagehide", () => enviar("saiu"));
        window.addEventListener("pageshow", (evento) => {
            if (evento.persisted) enviar("entrou"); // voltou pelo botão "voltar"
        });

        enviar("entrou");
        avisar();
    }

    return { iniciar };
})();

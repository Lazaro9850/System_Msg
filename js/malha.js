/* Malha quadriculada do fundo: acende o quadrado por onde o mouse passa. */
(() => {
    const TAMANHO = 80; // igual ao .quadrado no CSS
    const malha = document.getElementById("malha");
    let colunas = 0;

    function criar() {
        colunas = Math.ceil(window.innerWidth / TAMANHO);
        const linhas = Math.ceil(window.innerHeight / TAMANHO);
        malha.style.gridTemplateColumns = `repeat(${colunas}, ${TAMANHO}px)`;

        const quadrados = Array.from({ length: colunas * linhas }, (_, i) => {
            const quadrado = document.createElement("div");
            quadrado.className = "quadrado";
            quadrado.style.animationDelay = `${Math.floor(i / colunas) * 0.1}s`;
            return quadrado;
        });
        malha.replaceChildren(...quadrados);
    }

    function acender({ clientX, clientY }) {
        const indice = Math.floor(clientY / TAMANHO) * colunas + Math.floor(clientX / TAMANHO);
        const quadrado = malha.children[indice];
        if (!quadrado) return;

        quadrado.classList.add("aceso");
        clearTimeout(quadrado._timer);
        quadrado._timer = setTimeout(() => quadrado.classList.remove("aceso"), 1000);
    }

    let espera;
    window.addEventListener("resize", () => {
        clearTimeout(espera);
        espera = setTimeout(criar, 150);
    });

    // Quem pediu menos animação no sistema não vê o efeito.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        document.addEventListener("mousemove", acender);
    }

    criar();
})();

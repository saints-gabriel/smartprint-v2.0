// Comunicação direta (HTTP) com o ESP32 na rede WiFi local.
import { ESP32_URL } from "../config.js";

const comTimeout = async (url, opcoes = {}, ms = 4000) => {
    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), ms);
    try {
        return await fetch(url, { ...opcoes, signal: controlador.signal });
    } finally {
        clearTimeout(temporizador);
    }
};

export const statusImpressora = async () => {
    try {
        const resposta = await comTimeout(`${ESP32_URL}/status`);
        if (!resposta.ok) return { esp32: false, impressora: false };
        const dados = await resposta.json();
        return { esp32: true, impressora: Boolean(dados.impressora) };
    } catch {
        return { esp32: false, impressora: false };
    }
};

export const conectarImpressora = async () => {
    const resposta = await comTimeout(`${ESP32_URL}/connect`, { method: "POST" }, 15000);
    if (!resposta.ok) throw new Error("Não foi possível conectar à impressora.");
};

// Envia bytes ESC/POS já montados; o ESP32 apenas repassa à impressora.
export const imprimirBytes = async (bytes) => {
    const resposta = await comTimeout(
        `${ESP32_URL}/print`,
        {
            method: "POST",
            headers: { "Content-Type": "application/octet-stream" },
            body: bytes,
        },
        10000,
    );
    if (!resposta.ok) throw new Error("Falha ao enviar o cupom para a impressora.");
};

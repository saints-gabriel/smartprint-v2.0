// Comunicação direta (HTTP) com o ESP32 na rede WiFi local.
import axios from "axios";
import { ESP32_URL } from "../config.js";

export const statusImpressora = async () => {
    try {
        const { data: dados } = await axios.get(`${ESP32_URL}/status`, { timeout: 4000 });
        return { esp32: true, impressora: Boolean(dados.impressora) };
    } catch {
        return { esp32: false, impressora: false };
    }
};

export const conectarImpressora = async () => {
    try {
        await axios.post(`${ESP32_URL}/connect`, null, { timeout: 15000 });
    } catch {
        throw new Error("Não foi possível conectar à impressora.");
    }
};

// Envia bytes ESC/POS já montados; o ESP32 apenas repassa à impressora.
export const imprimirBytes = async (bytes) => {
    try {
        await axios.post(`${ESP32_URL}/print`, bytes, {
            headers: { "Content-Type": "application/octet-stream" },
            timeout: 10000,
        });
    } catch {
        throw new Error("Falha ao enviar o cupom para a impressora.");
    }
};

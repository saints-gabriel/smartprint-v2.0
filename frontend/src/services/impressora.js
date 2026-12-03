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

const ESC = "\x1B";
const GS = "\x1D";

const codificar = (texto) => new TextEncoder().encode(texto);

export const montarCupomCozinha = ({ mesa, cliente, hora, itens }) => {
    const linhas = [
        `${ESC}@${ESC}a\x01`,
        "CUPOM DA COZINHA",
        "------------------------------",
        `Mesa: ${mesa}`,
        `Cliente: ${cliente}`,
        `Horario: ${hora}`,
        "------------------------------",
        ...itens.flatMap((item) => [
            `${item.quantidade}x ${item.nome}`,
            ...(item.observacao ? [`  Obs: ${item.observacao}`] : []),
        ]),
        "------------------------------",
        `${GS}V\x00`,
    ];
    return codificar(linhas.join("\n"));
};

export const montarCupomCaixa = ({ mesa, cliente, itens, subtotal, taxaServico, total, encerradaEm }) => {
    const formatar = (valor) => `R$ ${valor.toFixed(2).replace(".", ",")}`;
    const linhas = [
        `${ESC}@${ESC}a\x01`,
        "CUPOM DO CAIXA",
        "------------------------------",
        `Mesa: ${mesa}`,
        `Cliente: ${cliente}`,
        `Encerrada: ${encerradaEm ? new Date(encerradaEm).toLocaleString("pt-BR") : "-"}`,
        "------------------------------",
        ...itens.flatMap((item) => [
            `${item.quantidade}x ${item.nome}`,
            `  ${formatar(item.quantidade * item.precoUnitario)}`,
        ]),
        "------------------------------",
        `Subtotal: ${formatar(subtotal)}`,
        `Taxa de servico: ${formatar(taxaServico)}`,
        `TOTAL: ${formatar(total)}`,
        "------------------------------",
        "Obrigado!",
        `${GS}V\x00`,
    ];
    return codificar(linhas.join("\n"));
};

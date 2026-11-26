// Adaptador HTTP para o backend. Contrato descrito no README.
import axios from "axios";
import { API_URL } from "../config.js";

const requisicao = async (caminho, { metodo = "GET", corpo } = {}) => {
    try {
        const { data } = await axios.request({
            url: `${API_URL}/api${caminho}`,
            method: metodo,
            data: corpo,
        });
        return data;
    } catch (erro) {
        const status = erro.response?.status;
        throw new Error(
            erro.response?.data?.erro ?? (status ? `Erro ${status} ao falar com o servidor.` : erro.message),
            { cause: erro },
        );
    }
};

export const comandasHttp = {
    listar: ({ status } = {}) =>
        requisicao(`/comandas${status ? `?status=${encodeURIComponent(status)}` : ""}`),

    abrir: (dados) => requisicao("/comandas", { metodo: "POST", corpo: dados }),

    adicionarItem: (comandaId, item) =>
        requisicao(`/comandas/${comandaId}/itens`, { metodo: "POST", corpo: item }),

    removerItem: (comandaId, itemId) =>
        requisicao(`/comandas/${comandaId}/itens/${itemId}`, { metodo: "DELETE" }),

    enviarCozinha: (comandaId) =>
        requisicao(`/comandas/${comandaId}/enviar-cozinha`, { metodo: "POST" }),

    encerrar: (comandaId, taxaAtiva) =>
        requisicao(`/comandas/${comandaId}/encerrar`, { metodo: "POST", corpo: { taxaAtiva } }),

    atualizarPreparo: (comandaId, itemId, status) =>
        requisicao(`/comandas/${comandaId}/itens/${itemId}/preparo`, { metodo: "PATCH", corpo: { status } }),
};

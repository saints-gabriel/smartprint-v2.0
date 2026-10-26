// Adaptador HTTP para o backend. Contrato descrito no README.
import { API_URL } from "../config.js";

const requisicao = async (caminho, { metodo = "GET", corpo } = {}) => {
    const resposta = await fetch(`${API_URL}${caminho}`, {
        method: metodo,
        headers: corpo ? { "Content-Type": "application/json" } : undefined,
        body: corpo ? JSON.stringify(corpo) : undefined,
    });

    if (!resposta.ok) {
        let mensagem = `Erro ${resposta.status} ao falar com o servidor.`;
        try {
            const dados = await resposta.json();
            if (dados?.mensagem) mensagem = dados.mensagem;
        } catch {
            // resposta sem corpo JSON: mantém a mensagem padrão
        }
        throw new Error(mensagem);
    }

    return resposta.status === 204 ? null : resposta.json();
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

    encerrar: (comandaId) =>
        requisicao(`/comandas/${comandaId}/encerrar`, { metodo: "POST" }),
};

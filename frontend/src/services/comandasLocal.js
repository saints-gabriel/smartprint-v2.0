// Adaptador local (localStorage). Mesma interface do adaptador HTTP,
// usado enquanto o backend não existe.
import { itensPendentes } from "../utils/comanda.js";

const CHAVE = "smartprint:comandas";

const ler = () => {
    try {
        return JSON.parse(localStorage.getItem(CHAVE)) ?? [];
    } catch {
        return [];
    }
};

const gravar = (comandas) => localStorage.setItem(CHAVE, JSON.stringify(comandas));

const atualizar = (id, alterar) => {
    const comandas = ler();
    const indice = comandas.findIndex((comanda) => comanda.id === id);
    if (indice === -1) throw new Error("Comanda não encontrada.");
    if (comandas[indice].status !== "aberta") throw new Error("A comanda já foi encerrada.");
    const atualizada = alterar(comandas[indice]);
    comandas[indice] = atualizada;
    gravar(comandas);
    return atualizada;
};

export const comandasLocal = {
    async listar({ status } = {}) {
        const comandas = ler();
        return status ? comandas.filter((comanda) => comanda.status === status) : comandas;
    },

    async abrir({ mesa, cliente }) {
        const comanda = {
            id: crypto.randomUUID(),
            mesa,
            cliente,
            status: "aberta",
            abertaEm: new Date().toISOString(),
            encerradaEm: null,
            itens: [],
        };
        gravar([...ler(), comanda]);
        return comanda;
    },

    async adicionarItem(comandaId, { nome, quantidade, precoUnitario, observacao }) {
        return atualizar(comandaId, (comanda) => ({
            ...comanda,
            itens: [
                ...comanda.itens,
                {
                    id: crypto.randomUUID(),
                    nome,
                    quantidade,
                    precoUnitario,
                    observacao: observacao ?? "",
                    enviadoCozinha: false,
                    enviadoCozinhaEm: null,
                    statusPreparo: "fila",
                },
            ],
        }));
    },

    async removerItem(comandaId, itemId) {
        return atualizar(comandaId, (comanda) => ({
            ...comanda,
            itens: comanda.itens.filter((item) => item.id !== itemId),
        }));
    },

    async enviarCozinha(comandaId) {
        let itensEnviados = [];
        const comanda = atualizar(comandaId, (atual) => {
            itensEnviados = itensPendentes(atual).map((item) => ({
                ...item,
                enviadoCozinha: true,
                enviadoCozinhaEm: new Date().toISOString(),
                statusPreparo: "fila",
            }));
            return {
                ...atual,
                itens: atual.itens.map((item) => item.enviadoCozinha
                    ? item
                    : { ...item, enviadoCozinha: true, enviadoCozinhaEm: new Date().toISOString(), statusPreparo: "fila" }),
            };
        });
        return { comanda, itensEnviados };
    },

    async encerrar(comandaId, taxaAtiva) {
        return atualizar(comandaId, (comanda) => {
            const subtotal = comanda.itens.reduce((total, item) => total + item.quantidade * item.precoUnitario * 100, 0);
            return {
                ...comanda,
                status: "encerrada",
                encerradaEm: new Date().toISOString(),
                taxaServicoAtiva: taxaAtiva === true,
                taxaServicoCentavos: taxaAtiva === true ? Math.round(subtotal * 0.1) : 0,
            };
        });
    },

    async atualizarPreparo(comandaId, itemId, status) {
        return atualizar(comandaId, (comanda) => ({
            ...comanda,
            itens: comanda.itens.map((item) => item.id === itemId ? { ...item, statusPreparo: status } : item),
        }));
    },
};

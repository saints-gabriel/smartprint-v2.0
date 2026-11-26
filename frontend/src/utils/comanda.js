import { TAXA_SERVICO } from "../config.js";

const arredondar = (valor) => Math.round(valor * 100) / 100;

export const totalItem = (item) => arredondar(item.quantidade * item.precoUnitario);

export const itensPendentes = (comanda) => comanda.itens.filter((item) => !item.enviadoCozinha);

export const calcularTotais = (itens, comanda) => {
    const subtotal = arredondar(itens.reduce((soma, item) => soma + totalItem(item), 0));
    const taxaServico = comanda?.taxaServicoAtiva
        ? arredondar((comanda.taxaServicoCentavos ?? 0) / 100)
        : arredondar(subtotal * TAXA_SERVICO);
    return { subtotal, taxaServico, total: arredondar(subtotal + taxaServico) };
};

import { useState } from "react";
import { calcularTotais, itensPendentes, totalItem } from "../utils/comanda.js";
import { formatarValor } from "../utils/formatters.js";
import { ItemModal } from "./ItemModal.jsx";
import { imprimirBytes, montarCupomCozinha, montarCupomCaixa } from "../services/impressora.js";

export const ComandaEditor = ({
    comanda,
    onAdicionarItem,
    onRemoverItem,
    onEnviarCozinha,
    onEncerrarConta,
}) => {
    const [modalAberto, setModalAberto] = useState(false);
    const [taxaAtivada, setTaxaAtivada] = useState(false);
    const { subtotal, taxaServico: valorTaxa } = calcularTotais(comanda.itens);
    const taxaServico = taxaAtivada ? valorTaxa : 0;
    const total = subtotal + taxaServico;
    const pendentes = itensPendentes(comanda).length;

    const enviarCozinha = async () => {
        const resultado = await onEnviarCozinha(comanda.id);
        if (!resultado) return;
        try {
            await imprimirBytes(montarCupomCozinha({
                mesa: comanda.mesa,
                cliente: comanda.cliente,
                hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
                itens: resultado.itensEnviados,
            }));
        } catch (erro) {
            window.alert(erro instanceof Error ? erro.message : "Falha ao imprimir o cupom da cozinha.");
        }
    };

    const encerrar = async () => {
        const confirmado = window.confirm(
            `Encerrar a conta da mesa ${comanda.mesa} (${comanda.cliente})? Total: ${formatarValor(total)}.`,
        );
        if (confirmado) {
            const encerrada = await onEncerrarConta(comanda.id, taxaAtivada);
            if (!encerrada) return;
            try {
                await imprimirBytes(montarCupomCaixa({
                    mesa: encerrada.mesa,
                    cliente: encerrada.cliente,
                    itens: encerrada.itens,
                    subtotal,
                    taxaServico,
                    total,
                    encerradaEm: encerrada.encerradaEm,
                }));
            } catch (erro) {
                window.alert(erro instanceof Error ? erro.message : "Falha ao imprimir o cupom do caixa.");
            }
        }
    };

    return (
        <section className="flex flex-col w-[75%] h-fit p-3 bg-white rounded-sm my-5">
            <h1 className="font-bold text-xl">Comanda - Mesa {comanda.mesa}</h1>
            <h3 className="text-gray-400">Cliente: {comanda.cliente}</h3>
            <div className="my-5">
                <div className="my-5 container mx-auto flex justify-between items-center">
                    <h2 className="font-bold">Itens da comanda</h2>
                    <button
                        type="button"
                        onClick={() => setModalAberto(true)}
                        className="hover:cursor-pointer px-4 py-2 bg-blue-200 hover:bg-blue-300 rounded-md transition-colors"
                    >
                        + Adicionar Itens
                    </button>
                </div>
                <div className={`rounded-sm bg-blue-100 w-full min-h-75 p-4 ${comanda.itens.length === 0 ? "flex items-center justify-center" : "grid grid-cols-3 content-start items-start gap-3"}`}>
                    {comanda.itens.length === 0 ? (
                        <p>Nenhum Item Adicionado.</p>
                    ) : (
                        comanda.itens.map((item) => (
                            <div key={item.id} className="min-w-0 rounded-sm bg-white p-3">
                                <div className="flex items-start justify-between gap-2">
                                    <p className="font-semibold">{item.quantidade}x {item.nome}</p>
                                    <button
                                        type="button"
                                        onClick={() => onRemoverItem(comanda.id, item.id)}
                                        aria-label={`Remover ${item.nome}`}
                                        className="rounded px-2 py-1 text-red-700 hover:bg-red-100"
                                    >
                                        Excluir
                                    </button>
                                </div>
                                {item.observacao && (
                                    <p className="text-sm text-gray-600">Obs: {item.observacao}</p>
                                )}
                                <p className="text-sm text-gray-600">{formatarValor(item.precoUnitario)} cada</p>
                                <div className="flex items-center justify-between gap-2">
                                    <p>{formatarValor(totalItem(item))}</p>
                                    {item.enviadoCozinha ? (
                                        <span className="rounded-md bg-green-100 px-2 py-0.5 text-sm text-green-500">Enviado</span>
                                    ) : (
                                        <span className="rounded-md bg-yellow-500 px-2 py-0.5 text-sm">Pendente</span>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
                <div className="flex mx-auto justify-between items-center">
                    <p>Subtotal:</p>
                    <p>{formatarValor(subtotal)}</p>
                </div>
                <div className="flex mx-auto justify-between items-center">
                    <label>
                        <input
                            type="checkbox"
                            checked={taxaAtivada}
                            onChange={(evento) => setTaxaAtivada(evento.target.checked)}
                        />{" "}
                        Taxa de serviço (10%):
                    </label>
                    <p>{formatarValor(taxaServico)}</p>
                </div>
                <div className="flex mx-auto justify-between items-center">
                    <p>Total da Comanda:</p>
                    <p className="text-3xl text-emerald-600">{formatarValor(total)}</p>
                </div>
                <div className="mt-4 flex gap-3">
                    <button
                        type="button"
                        onClick={enviarCozinha}
                        disabled={pendentes === 0}
                        className="rounded-md bg-emerald-600 px-4 py-2 text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        Enviar à cozinha{pendentes > 0 ? ` (${pendentes})` : ""}
                    </button>
                    <button
                        type="button"
                        onClick={encerrar}
                        disabled={comanda.itens.length === 0}
                        className="rounded-md bg-blue-500 px-4 py-2 transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        Encerrar Conta
                    </button>
                </div>
            </div>
            <ItemModal
                aberto={modalAberto}
                onFechar={() => setModalAberto(false)}
                onAdicionar={(item) => onAdicionarItem(comanda.id, item)}
            />
        </section>
    );
};

import { useEffect, useState } from "react";
import { Header } from "../elements/Header.jsx";
import { comandasApi } from "../services/comandas.js";
import { formatarHora } from "../utils/formatters.js";
import "../App.css";

const INTERVALO_ATUALIZACAO = 10000;
const ultimoEnvio = (itens) =>
    itens.reduce((maisRecente, item) => {
        if (!item.enviadoCozinhaEm) return maisRecente;
        return !maisRecente || item.enviadoCozinhaEm > maisRecente ? item.enviadoCozinhaEm : maisRecente;
    }, null);

export default function CozinhaPage() {
    const [comandas, setComandas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [atualizacao, setAtualizacao] = useState(0);

    useEffect(() => {
        let ativo = true;

        const carregarComandas = async () => {
            try {
                const lista = await comandasApi.listar({ status: "aberta" });
                if (ativo) {
                    setComandas(lista);
                    setErro("");
                }
            } catch (erro) {
                if (ativo) {
                    setErro(erro instanceof Error ? erro.message : "Erro inesperado.");
                }
            } finally {
                if (ativo) setCarregando(false);
            }
        };

        carregarComandas();
        const intervalo = setInterval(carregarComandas, INTERVALO_ATUALIZACAO);

        return () => {
            ativo = false;
            clearInterval(intervalo);
        };
    }, [atualizacao]);

    const comandasComPedidos = comandas
        .map((comanda) => ({
            ...comanda,
            itensEnviados: comanda.itens.filter((item) => item.enviadoCozinha),
        }))
        .filter((comanda) =>
            comanda.itensEnviados.length > 0 &&
            comanda.itensEnviados.some((item) => item.statusPreparo !== "pronto"),
        );

    const atualizarPreparo = async (comandaId, itemId, status) => {
        try {
            await comandasApi.atualizarPreparo(comandaId, itemId, status);
            setAtualizacao((valor) => valor + 1);
        } catch (erro) {
            setErro(erro instanceof Error ? erro.message : "Erro ao atualizar o preparo.");
        }
    };

    return (
        <main className="justify-self-center min-h-screen w-screen bg-blue-600 p-[5%] font-[Blinker]">
            <Header />
            <section className="my-5 rounded-sm bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-bold">Painel da Cozinha</h1>
                        <p className="mt-1 text-gray-600">Pedidos enviados pelas comandas abertas.</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setAtualizacao((valor) => valor + 1)}
                        className="rounded-md bg-blue-200 px-4 py-2 transition-colors hover:bg-blue-300"
                    >
                        Atualizar pedidos
                    </button>
                </div>

                {erro && (
                    <p role="alert" className="mt-4 rounded-sm bg-red-100 p-3 text-red-600">
                        Não foi possível carregar os pedidos: {erro}
                    </p>
                )}

                {carregando ? (
                    <p className="mt-5 text-gray-500">Carregando pedidos...</p>
                ) : comandasComPedidos.length === 0 ? (
                    <p className="mt-5 rounded-sm bg-blue-50 p-4 text-gray-600">
                        Nenhum pedido enviado à cozinha.
                    </p>
                ) : (
                    <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {comandasComPedidos.map((comanda) => (
                            <li key={comanda.id} className="rounded-md border border-blue-100 bg-blue-50 p-4">
                                <div className="flex items-start justify-between gap-3 border-b border-blue-100 pb-3">
                                    <div>
                                        <h2 className="text-xl font-bold">Mesa {comanda.mesa}</h2>
                                        <p className="text-gray-700">{comanda.cliente}</p>
                                    </div>
                                    <p className="shrink-0 text-sm text-gray-500">
                                        {formatarHora(ultimoEnvio(comanda.itensEnviados))}
                                    </p>
                                </div>
                                <ul className="mt-3 space-y-3">
                                    {comanda.itensEnviados.filter((item) => item.statusPreparo !== "pronto").map((item) => (
                                        <li key={item.id} className="rounded-sm bg-white p-3">
                                            <p className="font-semibold">
                                                <span className="mr-2 rounded bg-blue-100 px-2 py-1">
                                                    {item.quantidade}x
                                                </span>
                                                {item.nome}
                                            </p>
                                            {item.observacao && (
                                                <p className="mt-2 text-sm text-gray-600">
                                                    Observação: {item.observacao}
                                                </p>
                                            )}
                                            <p className="mt-2 text-sm font-semibold">
                                                {item.statusPreparo === "preparo" ? "Em preparo" : item.statusPreparo === "pronto" ? "Pronto" : "Na fila"}
                                            </p>
                                            <div className="mt-2 flex gap-2">
                                                {item.statusPreparo === "fila" && (
                                                    <button type="button" onClick={() => atualizarPreparo(comanda.id, item.id, "preparo")} className="rounded bg-yellow-200 px-2 py-1">
                                                        Iniciar
                                                    </button>
                                                )}
                                                {item.statusPreparo === "preparo" && (
                                                    <button type="button" onClick={() => atualizarPreparo(comanda.id, item.id, "pronto")} className="rounded bg-green-200 px-2 py-1">
                                                        Marcar pronto
                                                    </button>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </main>
    );
}

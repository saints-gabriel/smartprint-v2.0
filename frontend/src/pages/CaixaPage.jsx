import { useEffect, useState } from "react";
import { Header } from "../elements/Header.jsx";
import { Link } from "react-router-dom";
import { comandasApi } from "../services/comandas.js";
import { calcularTotais } from "../utils/comanda.js";
import { formatarValor } from "../utils/formatters.js";
import "../App.css";

export default function CaixaPage() {
    const [comandas, setComandas] = useState([]);
    const [erro, setErro] = useState("");

    useEffect(() => {
        comandasApi.listar({ status: "aberta" })
            .then(setComandas)
            .catch((erro) => setErro(erro instanceof Error ? erro.message : "Erro ao carregar o caixa."));
    }, []);

    return (
        <main className="min-h-screen w-screen bg-blue-600 p-[5%] font-[Blinker]">
            <Header />
            <section className="mt-5 rounded-sm bg-white p-5">
                <h1 className="text-3xl font-bold">Caixa</h1>
                <p className="mt-1 text-gray-600">Comandas abertas aguardando cobrança.</p>
                {erro && <p role="alert" className="mt-4 rounded bg-red-100 p-3 text-red-700">{erro}</p>}
                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {comandas.filter((comanda) => comanda.itens.length > 0).map((comanda) => {
                        const totais = calcularTotais(comanda.itens);
                        return (
                            <article key={comanda.id} className="rounded-md border border-blue-100 p-4">
                                <h2 className="text-xl font-bold">Mesa {comanda.mesa}</h2>
                                <p className="text-gray-700">{comanda.cliente}</p>
                                <p className="mt-3">{comanda.itens.length} item(ns)</p>
                                <p className="mt-1 text-2xl font-bold text-emerald-700">{formatarValor(totais.total)}</p>
                                <Link to="/comandas" className="mt-3 inline-block rounded-md bg-blue-500 px-4 py-2 text-white">
                                    Abrir comanda
                                </Link>
                            </article>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}

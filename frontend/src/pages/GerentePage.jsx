import { useEffect, useState } from "react";
import { comandasApi } from "../services/comandas.js";
import { calcularTotais } from "../utils/comanda.js";
import { formatarValor } from "../utils/formatters.js";
import {BotaoLogout} from "../elements/BotaoLogout.jsx";

export default function GerentePage() {
    const [comandas, setComandas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;

        comandasApi.listar()
            .then((lista) => {
                if (ativo) setComandas(lista);
            })
            .catch((erro) => {
                if (ativo) setErro(erro instanceof Error ? erro.message : "Erro inesperado.");
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, []);

    const encerradas = comandas.filter((comanda) => comanda.status === "encerrada");
    const rendaBruta = encerradas.reduce(
        (total, comanda) => total + calcularTotais(comanda.itens).total,
        0,
    );
    const pedidosEnviados = comandas.reduce(
        (total, comanda) =>
            total + comanda.itens.filter((item) => item.enviadoCozinha).length,
        0,
    );

    const indicadores = [
        ["Comandas Criadas:", comandas.length],
        ["Renda Bruta:", formatarValor(rendaBruta)],
        ["Pedidos Enviados:", pedidosEnviados],
        ["Comandas Abertas:", comandas.filter((comanda) => comanda.status === "aberta").length],
    ];

    return (
        <main className="min-h-screen w-screen bg-black p-[5%] font-[Blinker] text-white">
            <div className="flex items-center justify-between">
            <h1 className="text-5xl">Painel do Gerente</h1>
            <BotaoLogout />
            </div>
            {erro && <p role="alert" className="mt-4 text-red-300">Não foi possível carregar os indicadores: {erro}</p>}
            {carregando ? (
                <p className="mt-5 text-gray-300">Carregando indicadores...</p>
            ) : (
                <div className="mt-5 flex flex-wrap gap-5">
                    {indicadores.map(([titulo, valor]) => (
                        <div key={titulo} className="my-5 rounded-md bg-gray-800 p-5">
                            <h2 className="text-2xl">{titulo}</h2>
                            <p>{valor}</p>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
}
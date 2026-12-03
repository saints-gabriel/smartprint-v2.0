import { useEffect, useState } from "react";
import { comandasApi } from "../services/comandas.js";
import { calcularTotais } from "../utils/comanda.js";
import { formatarValor } from "../utils/formatters.js";

export default function AdminPage(){
    const [comandas, setComandas] = useState([]);
    const [erro, setErro] = useState("");

    useEffect(() => {
        comandasApi.listar()
            .then(setComandas)
            .catch((erro) => setErro(erro.message));
    }, []);

    const encerradas = comandas.filter((comanda) => comanda.status === "encerrada");
    const rendaBruta = encerradas.reduce(
        (total, comanda) => total + calcularTotais(comanda.itens, comanda).total,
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
        <main className="justify-self-center p-[5%] bg-black text-white w-screen h-screen font-[Blinker]">
            <h1 className="text-5xl ">Painel Admin</h1>
            {erro && <p role="alert">{erro}</p>}
            <div className="flex flex-wrap gap-5">
                {indicadores.map(([titulo, valor]) => (
                    <div key={titulo} className="rounded-md bg-gray-800 p-5 my-5">
                        <h2 className="text-2xl ">{titulo}</h2>
                        <p>{valor}</p>
                    </div>
                ))}
            </div>
        </main>
    );
}

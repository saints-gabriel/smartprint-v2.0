import { useEffect, useState } from "react";
import { comandasApi } from "../services/comandas.js";
import { calcularTotais } from "../utils/comanda.js";
import { formatarValor } from "../utils/formatters.js";
import { Header } from "../elements/Header.jsx";

export default function GerentePage() {
    const [comandas, setComandas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [mesa, setMesa] = useState("");
    const [valorMinimo, setValorMinimo] = useState("");
    const [horario, setHorario] = useState("");
    const [reservas, setReservas] = useState([]);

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

    useEffect(() => {
        const base = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api/reservas` : "/api/reservas";
        fetch(base)
            .then((resposta) => resposta.ok ? resposta.json() : [])
            .then(setReservas)
            .catch(() => setReservas([]));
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

    const historico = comandas.filter((comanda) => {
        const total = calcularTotais(comanda.itens, comanda).total;
        const data = new Date(comanda.abertaEm);
        const hora = `${String(data.getHours()).padStart(2, "0")}:${String(data.getMinutes()).padStart(2, "0")}`;
        return (!mesa || comanda.mesa.toLowerCase().includes(mesa.toLowerCase())) &&
            (!valorMinimo || total >= Number(valorMinimo)) &&
            (!horario || hora.startsWith(horario));
    });

    return (
        <main className="min-h-screen w-screen bg-black p-[5%] font-[Blinker]">
            <Header />
            <h1 className="text-5xl text-white my-3">Painel do Gerente</h1>
            {erro && <p role="alert" className="mt-4 text-red-300">Não foi possível carregar os indicadores: {erro}</p>}
            {carregando ? (
                <p className="mt-5 text-gray-300">Carregando indicadores...</p>
            ) : (
                <div className="mt-5 flex flex-wrap gap-5">
                    {indicadores.map(([titulo, valor]) => (
                        <div key={titulo} className="my-5 rounded-md bg-white p-5">
                            <h2 className="text-2xl">{titulo}</h2>
                            <p>{valor}</p>
                        </div>
                    ))}
                </div>
            )}
            <section className="mt-8 rounded-md bg-white p-5 text-gray-900">
                <h2 className="text-2xl font-bold">Histórico de comandas</h2>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                    <input value={mesa} onChange={(evento) => setMesa(evento.target.value)} placeholder="Filtrar por mesa" className="rounded border p-2" />
                    <input value={valorMinimo} onChange={(evento) => setValorMinimo(evento.target.value)} type="number" min="0" step="0.01" placeholder="Valor mínimo" className="rounded border p-2" />
                    <input value={horario} onChange={(evento) => setHorario(evento.target.value)} type="time" className="rounded border p-2" />
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {historico.map((comanda) => {
                        const totais = calcularTotais(comanda.itens, comanda);
                        return (
                            <article key={comanda.id} className="rounded border p-3">
                                <div className="flex justify-between">
                                    <b>Mesa {comanda.mesa} · {comanda.cliente}</b>
                                    <span className={comanda.status === "aberta" ? "text-amber-700" : "text-green-700"}>
                                        {comanda.status === "aberta" ? "Aberta" : "Encerrada"}
                                    </span>
                                </div>
                                <p>{new Date(comanda.abertaEm).toLocaleString("pt-BR")}</p>
                                <p className="font-bold">{formatarValor(totais.total)}</p>
                            </article>
                        );
                    })}
                </div>
            </section>
            <section className="mt-8 rounded-md bg-white p-5 text-gray-900">
                <h2 className="text-2xl font-bold">Reservas</h2>
                {reservas.length === 0 ? (
                    <p className="mt-3 text-gray-600">Nenhuma reserva registrada.</p>
                ) : (
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {reservas.map((reserva) => (
                            <article key={reserva.id} className="rounded border p-3">
                                <b>{reserva.codigo} · {reserva.nome}</b>
                                <p>{reserva.data} às {reserva.hora} · {reserva.pessoas} pessoa(s)</p>
                                <p>{reserva.telefone} · {reserva.area}</p>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
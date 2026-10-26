import { calcularTotais, itensPendentes } from "../utils/comanda.js";
import { formatarHora, formatarValor } from "../utils/formatters.js";

export const ComandasAbertas = ({ comandas, carregando, selecionadaId, onSelecionar, onNova }) => {
    return (
        <aside className="my-5 h-screen w-[25%] overflow-y-auto rounded-sm bg-white p-3">
            <div className="flex items-center justify-between gap-2">
                <h1 className="font-bold text-xl">Comandas Abertas</h1>
                <button
                    type="button"
                    onClick={onNova}
                    className="hover:cursor-pointer px-3 py-1 bg-blue-200 hover:bg-blue-300 rounded-md transition-colors"
                >
                    + Nova
                </button>
            </div>
            {carregando ? (
                <p className="mt-4 text-gray-500">Carregando...</p>
            ) : comandas.length === 0 ? (
                <p className="mt-4 text-gray-500">Nenhuma comanda aberta.</p>
            ) : (
                <ul className="mt-4 space-y-3">
                    {comandas.map((comanda) => {
                        const pendentes = itensPendentes(comanda).length;
                        const selecionada = comanda.id === selecionadaId;
                        return (
                            <li key={comanda.id}>
                                <button
                                    type="button"
                                    onClick={() => onSelecionar(comanda.id)}
                                    className={`w-full rounded-md p-3 text-left transition-colors hover:cursor-pointer ${selecionada ? "bg-blue-200" : "bg-blue-50 hover:bg-blue-100"}`}
                                >
                                    <h2 className="font-bold">{comanda.cliente}</h2>
                                    <p className="text-sm text-gray-600">
                                        Mesa {comanda.mesa} - aberta às {formatarHora(comanda.abertaEm)}
                                    </p>
                                    <p className="my-2 border-y border-blue-100 py-2 text-sm">
                                        {comanda.itens.length} {comanda.itens.length === 1 ? "item" : "itens"}
                                        {pendentes > 0 && (
                                            <span className="ml-2 rounded-md bg-yellow-500 px-2 py-0.5">
                                                {pendentes} pendente{pendentes > 1 ? "s" : ""}
                                            </span>
                                        )}
                                    </p>
                                    <p className="flex justify-between font-semibold">
                                        <span>Total</span>
                                        <span>{formatarValor(calcularTotais(comanda.itens).total)}</span>
                                    </p>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </aside>
    );
};

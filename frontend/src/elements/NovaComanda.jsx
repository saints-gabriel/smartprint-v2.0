import { useState } from "react";

export const NovaComanda = ({ onAbrirComanda }) => {
    const [numeroMesa, setNumeroMesa] = useState("");
    const [nomeCliente, setNomeCliente] = useState("");

    const abrirComanda = async (event) => {
        event.preventDefault();
        const comanda = await onAbrirComanda({
            mesa: numeroMesa.trim(),
            cliente: nomeCliente.trim(),
        });
        if (comanda) {
            setNumeroMesa("");
            setNomeCliente("");
        }
    };

    return (
        <section className="flex flex-col w-[75%] h-fit p-3 bg-white rounded-sm my-5">
            <h1 className="font-bold text-xl">Nova Comanda</h1>
            <h3 className="text-gray-400">Preencha com os dados da mesa e do cliente.</h3>
            <form onSubmit={abrirComanda} className="my-5">
                <h2 className="font-bold">Informações da Comanda</h2>
                <div className="flex flex-row gap-5">
                    <label htmlFor="numMesa">
                        Número da Mesa
                        <br />
                        <input
                            name="numMesa"
                            id="numMesa"
                            value={numeroMesa}
                            onChange={(event) => setNumeroMesa(event.target.value)}
                            required
                            pattern=".*\S.*"
                            title="Informe o número da mesa."
                            className="rounded-sm border-2"
                        />
                    </label>
                    <label htmlFor="nomCliente">
                        Nome do Cliente <br />
                        <input
                            name="nomCliente"
                            id="nomCliente"
                            value={nomeCliente}
                            onChange={(event) => setNomeCliente(event.target.value)}
                            required
                            pattern=".*\S.*"
                            title="Informe o nome do cliente."
                            className="rounded-sm border-2"
                        />
                    </label>
                </div>
                <button
                    type="submit"
                    className="mt-4 rounded-md bg-emerald-600 px-4 py-2 text-white transition-colors hover:bg-emerald-700"
                >
                    Abrir comanda
                </button>
            </form>
        </section>
    );
};

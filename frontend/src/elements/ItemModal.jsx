import { useEffect, useRef, useState } from "react";

const ESTADO_INICIAL = { nome: "", quantidade: "1", precoUnitario: "", observacao: "" };

export const ItemModal = ({ aberto, onFechar, onAdicionar }) => {
    const [campos, setCampos] = useState(ESTADO_INICIAL);
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (aberto && !dialog.open) {
            dialog.showModal();
        } else if (!aberto && dialog.open) {
            dialog.close();
        }
    }, [aberto]);

    const alterar = (campo) => (event) =>
        setCampos((atuais) => ({ ...atuais, [campo]: event.target.value }));

    const adicionar = async (event) => {
        event.preventDefault();
        const item = await onAdicionar({
            nome: campos.nome.trim(),
            quantidade: Number(campos.quantidade),
            precoUnitario: Number(campos.precoUnitario),
            observacao: campos.observacao.trim(),
        });
        if (item) {
            setCampos(ESTADO_INICIAL);
            onFechar();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="titulo-modal-item"
            onClose={onFechar}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onFechar();
                }
            }}
            className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md border-0 bg-transparent p-0 backdrop:bg-black/50"
        >
            <form onSubmit={adicionar} className="rounded-md bg-white p-6 shadow-xl">
                <h2 id="titulo-modal-item" className="mb-4 text-xl font-bold">Adicionar item</h2>
                <label htmlFor="nomeItem" className="mb-3 block">
                    Nome do produto
                    <input
                        autoComplete="off"
                        autoFocus
                        id="nomeItem"
                        name="nomeItem"
                        type="text"
                        required
                        pattern=".*\S.*"
                        title="Informe o nome do produto."
                        value={campos.nome}
                        onChange={alterar("nome")}
                        className="mt-1 block w-full rounded-sm border-2 p-2"
                    />
                </label>
                <div className="mb-3 flex gap-3">
                    <label htmlFor="quantidadeItem" className="block w-1/3">
                        Quantidade
                        <input
                            id="quantidadeItem"
                            name="quantidadeItem"
                            type="number"
                            min="1"
                            step="1"
                            required
                            value={campos.quantidade}
                            onChange={alterar("quantidade")}
                            className="mt-1 block w-full rounded-sm border-2 p-2"
                        />
                    </label>
                    <label htmlFor="valorItem" className="block w-2/3">
                        Preço unitário
                        <input
                            id="valorItem"
                            name="valorItem"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={campos.precoUnitario}
                            onChange={alterar("precoUnitario")}
                            className="mt-1 block w-full rounded-sm border-2 p-2"
                        />
                    </label>
                </div>
                <label htmlFor="observacaoItem" className="mb-5 block">
                    Observação (opcional)
                    <input
                        autoComplete="off"
                        id="observacaoItem"
                        name="observacaoItem"
                        type="text"
                        value={campos.observacao}
                        onChange={alterar("observacao")}
                        className="mt-1 block w-full rounded-sm border-2 p-2"
                    />
                </label>
                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onFechar}
                        className="rounded-md border px-4 py-2 hover:bg-gray-100"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className="rounded-md bg-blue-200 px-4 py-2 hover:bg-blue-300"
                    >
                        Adicionar
                    </button>
                </div>
            </form>
        </dialog>
    );
};

import { useCallback, useEffect, useState } from "react";
import { comandasApi } from "../services/comandas.js";

const mensagemDoErro = (erro) => (erro instanceof Error ? erro.message : "Erro inesperado.");

export const useComandas = () => {
    const [comandas, setComandas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;
        comandasApi
            .listar({ status: "aberta" })
            .then((lista) => ativo && setComandas(lista))
            .catch((e) => ativo && setErro(mensagemDoErro(e)))
            .finally(() => ativo && setCarregando(false));
        return () => {
            ativo = false;
        };
    }, []);

    const substituir = useCallback((atualizada) => {
        setComandas((atuais) =>
            atualizada.status === "aberta"
                ? atuais.map((comanda) => (comanda.id === atualizada.id ? atualizada : comanda))
                : atuais.filter((comanda) => comanda.id !== atualizada.id),
        );
    }, []);

    // Executa uma ação da API tratando erro; devolve o resultado ou null.
    const executar = useCallback(async (acao) => {
        setErro("");
        try {
            return await acao();
        } catch (e) {
            setErro(mensagemDoErro(e));
            return null;
        }
    }, []);

    const abrirComanda = (dados) =>
        executar(async () => {
            const nova = await comandasApi.abrir(dados);
            setComandas((atuais) => [nova, ...atuais]);
            return nova;
        });

    const adicionarItem = (comandaId, item) =>
        executar(async () => {
            const atualizada = await comandasApi.adicionarItem(comandaId, item);
            substituir(atualizada);
            return atualizada;
        });

    const removerItem = (comandaId, itemId) =>
        executar(async () => {
            const atualizada = await comandasApi.removerItem(comandaId, itemId);
            substituir(atualizada);
            return atualizada;
        });

    const enviarCozinha = (comandaId) =>
        executar(async () => {
            const resultado = await comandasApi.enviarCozinha(comandaId);
            substituir(resultado.comanda);
            return resultado;
        });

    const encerrarConta = (comandaId, taxaAtiva) =>
        executar(async () => {
            const encerrada = await comandasApi.encerrar(comandaId, taxaAtiva);
            substituir(encerrada);
            return encerrada;
        });

    return {
        comandas,
        carregando,
        erro,
        limparErro: () => setErro(""),
        abrirComanda,
        adicionarItem,
        removerItem,
        enviarCozinha,
        encerrarConta,
    };
};

import { Comanda, ItemComanda, sequelize } from "../models/index.js";
import { validarNovaComanda, validarNovoItem } from "../schemas/comanda.schema.js";
import { conflict, notFound } from "../utils/HttpError.js";

const incluirItens = {
    model: ItemComanda,
    as: "itens",
};

const ordemItens = [[{ model: ItemComanda, as: "itens" }, "ordem", "ASC"]];

// Formato esperado pelo front-end (preço em reais).
const serializarItem = (item) => ({
    id: item.id,
    nome: item.nome,
    quantidade: item.quantidade,
    precoUnitario: item.precoCentavos / 100,
    observacao: item.observacao,
    enviadoCozinha: item.enviadoCozinha,
    enviadoCozinhaEm: item.enviadoCozinhaEm ? item.enviadoCozinhaEm.toISOString() : null,
    statusPreparo: item.statusPreparo,
});

export const serializarComanda = (comanda) => ({
    id: comanda.id,
    mesa: comanda.mesa,
    cliente: comanda.cliente,
    status: comanda.status,
    abertaEm: comanda.abertaEm.toISOString(),
    encerradaEm: comanda.encerradaEm ? comanda.encerradaEm.toISOString() : null,
    taxaServicoAtiva: comanda.taxaServicoAtiva,
    taxaServicoCentavos: comanda.taxaServicoCentavos,
    itens: (comanda.itens ?? []).map(serializarItem),
});

const buscarComanda = async (id, opcoes = {}) => {
    const comanda = await Comanda.findByPk(id, {
        include: [incluirItens],
        order: ordemItens,
        ...opcoes,
    });
    if (!comanda) throw notFound("Comanda não encontrada.");
    return comanda;
};

const exigirAberta = (comanda) => {
    if (comanda.status !== "aberta") throw conflict("A comanda já foi encerrada.");
};

export const listar = async ({ status } = {}) => {
    const comandas = await Comanda.findAll({
        where: status ? { status } : undefined,
        include: [incluirItens],
        order: [["abertaEm", "DESC"], ...ordemItens],
    });
    return comandas.map(serializarComanda);
};

export const abrir = async (corpo) => {
    const dados = validarNovaComanda(corpo);
    const comanda = await Comanda.create(dados);
    return serializarComanda(await buscarComanda(comanda.id));
};

export const adicionarItem = async (comandaId, corpo) => {
    const dados = validarNovoItem(corpo);

    await sequelize.transaction(async (transaction) => {
        const comanda = await buscarComanda(comandaId, { transaction });
        exigirAberta(comanda);
        const ordem = (await ItemComanda.max("ordem", { where: { comandaId }, transaction })) ?? 0;
        await ItemComanda.create({ ...dados, comandaId, ordem: ordem + 1 }, { transaction });
    });

    return serializarComanda(await buscarComanda(comandaId));
};

export const removerItem = async (comandaId, itemId) => {
    await sequelize.transaction(async (transaction) => {
        const comanda = await buscarComanda(comandaId, { transaction });
        exigirAberta(comanda);
        const removidos = await ItemComanda.destroy({ where: { id: itemId, comandaId }, transaction });
        if (removidos === 0) throw notFound("Item não encontrado nesta comanda.");
    });

    return serializarComanda(await buscarComanda(comandaId));
};

export const enviarCozinha = async (comandaId) => {
    let itensEnviados = [];

    await sequelize.transaction(async (transaction) => {
        const comanda = await buscarComanda(comandaId, { transaction });
        exigirAberta(comanda);
        const pendentes = comanda.itens.filter((item) => !item.enviadoCozinha);
        if (pendentes.length === 0) throw conflict("Não há itens pendentes para enviar à cozinha.");

        await ItemComanda.update(
            { enviadoCozinha: true, enviadoCozinhaEm: new Date(), statusPreparo: "fila" },
            { where: { id: pendentes.map((item) => item.id) }, transaction },
        );
        itensEnviados = pendentes.map((item) => ({ ...serializarItem(item), enviadoCozinha: true }));
    });

    return { comanda: serializarComanda(await buscarComanda(comandaId)), itensEnviados };
};

export const encerrar = async (comandaId, corpo = {}) => {
    await sequelize.transaction(async (transaction) => {
        const comanda = await buscarComanda(comandaId, { transaction });
        exigirAberta(comanda);
        if (comanda.itens.length === 0) throw conflict("Não é possível encerrar uma comanda sem itens.");
        const taxaAtiva = corpo.taxaAtiva === true;
        const subtotalCentavos = comanda.itens.reduce(
            (total, item) => total + item.precoCentavos * item.quantidade,
            0,
        );
        const taxaCentavos = taxaAtiva ? Math.round(subtotalCentavos * 0.1) : 0;
        await comanda.update({
            status: "encerrada",
            encerradaEm: new Date(),
            taxaServicoAtiva: taxaAtiva,
            taxaServicoCentavos: taxaCentavos,
        }, { transaction });
    });

    return serializarComanda(await buscarComanda(comandaId));
};

export const atualizarPreparo = async (comandaId, itemId, statusPreparo) => {
    const statusValidos = ["fila", "preparo", "pronto"];
    if (!statusValidos.includes(statusPreparo)) throw conflict("Status de preparo inválido.");
    await sequelize.transaction(async (transaction) => {
        const comanda = await buscarComanda(comandaId, { transaction });
        const atualizados = await ItemComanda.update(
            { statusPreparo },
            { where: { id: itemId, comandaId: comanda.id, enviadoCozinha: true }, transaction },
        );
        if (atualizados[0] === 0) throw notFound("Item enviado não encontrado nesta comanda.");
    });
    return serializarComanda(await buscarComanda(comandaId));
};

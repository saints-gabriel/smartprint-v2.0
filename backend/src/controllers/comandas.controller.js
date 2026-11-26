import * as service from "../services/comandas.service.js";
import { badRequest } from "../utils/HttpError.js";

const STATUS_VALIDOS = ["aberta", "encerrada"];

export const listar = async (req, res) => {
    const { status } = req.query;
    if (status !== undefined && !STATUS_VALIDOS.includes(status)) {
        throw badRequest("Status inválido. Use aberta ou encerrada.");
    }
    res.json(await service.listar({ status }));
};

export const abrir = async (req, res) => {
    res.status(201).json(await service.abrir(req.body));
};

export const adicionarItem = async (req, res) => {
    res.status(201).json(await service.adicionarItem(req.params.id, req.body));
};

export const removerItem = async (req, res) => {
    res.json(await service.removerItem(req.params.id, req.params.itemId));
};

export const enviarCozinha = async (req, res) => {
    res.json(await service.enviarCozinha(req.params.id));
};

export const encerrar = async (req, res) => {
    res.json(await service.encerrar(req.params.id, req.body));
};

export const atualizarPreparo = async (req, res) => {
    res.json(await service.atualizarPreparo(req.params.id, req.params.itemId, req.body.status));
};

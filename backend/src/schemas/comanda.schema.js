import { badRequest } from "../utils/HttpError.js";

const texto = (valor, campo, maximo, { obrigatorio = true } = {}) => {
    if (valor === undefined || valor === null || valor === "") {
        if (obrigatorio) throw badRequest(`Informe ${campo}.`);
        return "";
    }
    if (typeof valor !== "string") throw badRequest(`${campo} deve ser um texto.`);
    const limpo = valor.trim();
    if (obrigatorio && !limpo) throw badRequest(`Informe ${campo}.`);
    if (limpo.length > maximo) throw badRequest(`${campo} deve ter no máximo ${maximo} caracteres.`);
    return limpo;
};

export const validarNovaComanda = (corpo = {}) => ({
    mesa: texto(corpo.mesa, "o número da mesa", 20),
    cliente: texto(corpo.cliente, "o nome do cliente", 120),
});

export const validarNovoItem = (corpo = {}) => {
    const nome = texto(corpo.nome, "o nome do produto", 120);
    const observacao = texto(corpo.observacao, "a observação", 200, { obrigatorio: false });

    const { quantidade, precoUnitario } = corpo;
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 999) {
        throw badRequest("A quantidade deve ser um número inteiro entre 1 e 999.");
    }
    if (typeof precoUnitario !== "number" || !Number.isFinite(precoUnitario) || precoUnitario < 0) {
        throw badRequest("O preço unitário deve ser um número maior ou igual a zero.");
    }

    return { nome, observacao, quantidade, precoCentavos: Math.round(precoUnitario * 100) };
};

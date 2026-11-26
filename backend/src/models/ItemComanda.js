import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

// O preço é guardado em centavos (inteiro) para evitar erros de ponto flutuante.
export const ItemComanda = sequelize.define(
    "ItemComanda",
    {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        comandaId: { type: DataTypes.UUID, allowNull: false },
        ordem: { type: DataTypes.INTEGER, allowNull: false },
        nome: { type: DataTypes.STRING(120), allowNull: false },
        quantidade: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
        precoCentavos: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
        observacao: { type: DataTypes.STRING(200), allowNull: false, defaultValue: "" },
        enviadoCozinha: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        enviadoCozinhaEm: { type: DataTypes.DATE, allowNull: true },
        statusPreparo: {
            type: DataTypes.STRING(12),
            allowNull: false,
            defaultValue: "fila",
            validate: { isIn: [["fila", "preparo", "pronto"]] },
        },
    },
    { tableName: "itens_comanda" },
);

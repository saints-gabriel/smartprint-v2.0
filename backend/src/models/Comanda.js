import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const STATUS_COMANDA = ["aberta", "encerrada"];

export const Comanda = sequelize.define(
    "Comanda",
    {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        mesa: { type: DataTypes.STRING(20), allowNull: false },
        cliente: { type: DataTypes.STRING(120), allowNull: false },
        status: {
            type: DataTypes.STRING(12),
            allowNull: false,
            defaultValue: "aberta",
            validate: { isIn: [STATUS_COMANDA] },
        },
        abertaEm: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        encerradaEm: { type: DataTypes.DATE, allowNull: true },
        taxaServicoAtiva: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        taxaServicoCentavos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: "comandas" },
);

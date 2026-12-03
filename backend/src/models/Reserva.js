import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const Reserva = sequelize.define(
    "Reserva",
    {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        codigo: { type: DataTypes.STRING(20), allowNull: false, unique: true },
        nome: { type: DataTypes.STRING(120), allowNull: false },
        telefone: { type: DataTypes.STRING(30), allowNull: false },
        data: { type: DataTypes.STRING(10), allowNull: false },
        hora: { type: DataTypes.STRING(5), allowNull: false },
        pessoas: { type: DataTypes.INTEGER, allowNull: false },
        area: { type: DataTypes.STRING(50), allowNull: false },
        obs: { type: DataTypes.STRING(500), allowNull: false, defaultValue: "" },
        status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "confirmada" },
        criadaEm: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: "reservas" },
);

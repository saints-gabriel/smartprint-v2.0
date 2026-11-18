import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const PERFIS_USUARIO = ["administrador", "gerente", "operacional"];

export const Usuario = sequelize.define(
    "Usuario",
    {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        nome: { type: DataTypes.STRING(120), allowNull: false },
        usuario: { type: DataTypes.STRING(40), allowNull: false, unique: true },
        email: { type: DataTypes.STRING(160), allowNull: false, unique: true },
        senhaHash: { type: DataTypes.STRING(128), allowNull: false },
        senhaSalt: { type: DataTypes.STRING(32), allowNull: false },
        perfil: {
            type: DataTypes.STRING(20),
            allowNull: false,
            validate: { isIn: [PERFIS_USUARIO] },
        },
    },
    { tableName: "usuarios" },
);

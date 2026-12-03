import { sequelize } from "../config/database.js";
import { Comanda } from "./Comanda.js";
import { ItemComanda } from "./ItemComanda.js";
import { Usuario } from "./Usuario.js";
import { Reserva } from "./Reserva.js";

Comanda.hasMany(ItemComanda, {
    as: "itens",
    foreignKey: { name: "comandaId", allowNull: false },
    onDelete: "CASCADE",
});
ItemComanda.belongsTo(Comanda, { as: "comanda", foreignKey: "comandaId" });

export { sequelize, Comanda, ItemComanda, Usuario, Reserva };

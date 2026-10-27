import fs from "node:fs";
import path from "node:path";
import { Sequelize } from "sequelize";
import { env } from "./env.js";

const emMemoria = env.dbPath === ":memory:";

if (!emMemoria) {
    fs.mkdirSync(path.dirname(path.resolve(env.dbPath)), { recursive: true });
}

export const sequelize = new Sequelize({
    dialect: "sqlite",
    storage: env.dbPath,
    logging: false,
});

// WAL melhora a concorrência de leitura/escrita e é exigido por ferramentas
// de replicação como o Litestream.
export const configurarSqlite = async () => {
    if (!emMemoria) {
        await sequelize.query("PRAGMA journal_mode = WAL;");
    }
    await sequelize.query("PRAGMA foreign_keys = ON;");
};

import { app } from "./app.js";
import { configurarSqlite } from "./config/database.js";
import { env } from "./config/env.js";
import { criarContasIniciais } from "./services/auth.service.js";
import { sequelize } from "./models/index.js";

await configurarSqlite();
await sequelize.sync({ alter: true });
await criarContasIniciais();

app.listen(env.port, () => {
    console.log(`SmartPrint API em http://localhost:${env.port} (banco: ${env.dbPath})`);
});

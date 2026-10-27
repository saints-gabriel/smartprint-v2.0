import { app } from "./app.js";
import { configurarSqlite } from "./config/database.js";
import { env } from "./config/env.js";
import { sequelize } from "./models/index.js";

await configurarSqlite();
await sequelize.sync();

app.listen(env.port, () => {
    console.log(`SmartPrint API em http://localhost:${env.port} (banco: ${env.dbPath})`);
});

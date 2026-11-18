import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.routes.js";
import { comandasRouter } from "./routes/comandas.routes.js";
import { HttpError } from "./utils/HttpError.js";

export const app = express();

app.use(cors({ origin: env.corsOrigin === "*" ? true : env.corsOrigin }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/comandas", comandasRouter);

app.use((_req, res) => res.status(404).json({ erro: "Rota não encontrada." }));

// Express 5 encaminha erros de handlers async para cá.
// eslint-disable-next-line no-unused-vars
app.use((erro, _req, res, _next) => {
    if (erro instanceof HttpError) {
        return res.status(erro.status).json({ erro: erro.message });
    }
    if (erro?.type === "entity.parse.failed") {
        return res.status(400).json({ erro: "JSON inválido." });
    }
    console.error(erro);
    res.status(500).json({ erro: "Erro interno do servidor." });
});

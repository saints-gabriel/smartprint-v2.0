import { Router } from "express";
import * as controller from "../controllers/comandas.controller.js";

export const comandasRouter = Router();

comandasRouter.get("/", controller.listar);
comandasRouter.post("/", controller.abrir);
comandasRouter.post("/:id/itens", controller.adicionarItem);
comandasRouter.delete("/:id/itens/:itemId", controller.removerItem);
comandasRouter.post("/:id/enviar-cozinha", controller.enviarCozinha);
comandasRouter.post("/:id/encerrar", controller.encerrar);
comandasRouter.patch("/:id/itens/:itemId/preparo", controller.atualizarPreparo);

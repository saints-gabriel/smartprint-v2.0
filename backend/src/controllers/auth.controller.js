import { autenticarUsuario } from "../services/auth.service.js";

export async function login(req, res) {
    const sessao = await autenticarUsuario(req.body?.usuario, req.body?.senha);
    res.json(sessao);
}

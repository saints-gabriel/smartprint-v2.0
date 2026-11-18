import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Usuario } from "../models/Usuario.js";
import { HttpError } from "../utils/HttpError.js";

const scrypt = promisify(scryptCallback);
const TAMANHO_HASH = 64;

const contasIniciais = [
    { nome: "Ana Souza", usuario: "admin", email: "admin@smartprint.com", senha: "admin123", perfil: "administrador" },
    { nome: "Bruno Lima", usuario: "gerente", email: "gerente@smartprint.com", senha: "gerente123", perfil: "gerente" },
    { nome: "Carla Dias", usuario: "operacional", email: "operacional@smartprint.com", senha: "oper123", perfil: "operacional" },
];

async function criarCredenciais(senha) {
    const salt = randomBytes(16).toString("hex");
    const hash = await scrypt(senha, salt, TAMANHO_HASH);
    return { senhaSalt: salt, senhaHash: hash.toString("hex") };
}

export async function criarContasIniciais() {
    for (const conta of contasIniciais) {
        const credenciais = await criarCredenciais(conta.senha);
        await Usuario.findOrCreate({
            where: { usuario: conta.usuario },
            defaults: {
                nome: conta.nome,
                email: conta.email,
                perfil: conta.perfil,
                ...credenciais,
            },
        });
    }
}

export async function autenticarUsuario(usuario, senha) {
    if (typeof usuario !== "string" || typeof senha !== "string" || !usuario.trim() || !senha) {
        throw new HttpError(400, "Informe usuário e senha.");
    }

    const valor = usuario.trim().toLowerCase();
    const conta = await Usuario.findOne({
        where: { usuario: valor },
    }) ?? await Usuario.findOne({
        where: { email: valor },
    });

    if (!conta) {
        throw new HttpError(401, "Usuário ou senha incorretos.");
    }

    const hash = await scrypt(senha, conta.senhaSalt, TAMANHO_HASH);
    const hashSalvo = Buffer.from(conta.senhaHash, "hex");
    if (hashSalvo.length !== hash.length || !timingSafeEqual(hash, hashSalvo)) {
        throw new HttpError(401, "Usuário ou senha incorretos.");
    }

    return { nome: conta.nome, perfil: conta.perfil };
}

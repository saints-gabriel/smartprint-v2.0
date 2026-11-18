import { after, test } from "node:test";
import assert from "node:assert/strict";

process.env.DB_PATH = ":memory:";

const [{ app }, { sequelize, Usuario }, { criarContasIniciais }] = await Promise.all([
    import("../src/app.js"),
    import("../src/models/index.js"),
    import("../src/services/auth.service.js"),
]);

await sequelize.sync();
await criarContasIniciais();
await criarContasIniciais();
assert.equal(await Usuario.count(), 3);
const usuarioAdmin = await Usuario.findOne({ where: { usuario: "admin" } });
assert.notEqual(usuarioAdmin.senhaHash, "admin123");
const server = app.listen(0);
await new Promise((resolve) => server.once("listening", resolve));
const url = `http://localhost:${server.address().port}/api/auth/login`;

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
    await sequelize.close();
});

test("login retorna o perfil da conta e aceita usuário ou e-mail", async () => {
    const contas = [
        { usuario: "admin", senha: "admin123", perfil: "administrador" },
        { usuario: "gerente@smartprint.com", senha: "gerente123", perfil: "gerente" },
        { usuario: "operacional", senha: "oper123", perfil: "operacional" },
    ];

    for (const conta of contas) {
        const resposta = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario: conta.usuario, senha: conta.senha }),
        });

        assert.equal(resposta.status, 200);
        assert.equal((await resposta.json()).perfil, conta.perfil);
    }
});

test("login rejeita senha incorreta e campos ausentes", async () => {
    const incorreta = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: "admin", senha: "errada" }),
    });
    assert.equal(incorreta.status, 401);

    const ausente = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: "admin" }),
    });
    assert.equal(ausente.status, 400);
});
